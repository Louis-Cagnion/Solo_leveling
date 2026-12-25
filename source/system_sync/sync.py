"""Commande `sync` (T10) : lit `/professor` et l'API 42, applique les règles, écrit l'état.

Ordre : règles, `.env`, dossier de sortie, six sources de `/professor`, API 42, table XP,
catalogue des projets 42, construction de l'état (`state_builder`), écriture atomique
validée (`output.write`), puis ligne de trajectoire. `--no-api` relit le cache de l'API
42 sans la consulter. Les caches de l'API 42 (`cache/api42.json`), de la table XP
(`cache/xp_table.json`) et du catalogue (`cache/project_catalogue.json`) et la trajectoire
(`history/trajectory.jsonl`) vivent dans le dossier de la sortie, comme le fichier
facultatif des dates d'achievements (`achievement_dates.json`). Le journal (horodatage,
niveau) va sur l'erreur standard, avec le secret et les chemins des caches masqués.
"""

import argparse
import contextlib
import json
import logging
import math
import os
import sys
import webbrowser
from dataclasses import dataclass, replace
from datetime import date, datetime, timezone
from pathlib import Path

from system_sync import names, output, state_builder
from system_sync.config import (
    ConfigError,
    check_env,
    load_env,
    load_rules,
    rules_fingerprint,
)
from system_sync.model import Anomaly
from system_sync.rules.titles import TITLE_METRIC
from system_sync.sources import (
    achievement_dates,
    api42,
    professor,
    project_catalogue,
    xp_table,
)

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_RULES = ROOT / "config" / "rules.toml"
DEFAULT_OUTPUT = ROOT / "data" / "state.js"
PROG = "python3 -m system_sync sync"
LOGGER = logging.getLogger(__name__)
LOG_ROOT = "system_sync"
LOG_FORMAT = "%(asctime)s %(levelname)s %(message)s"
LOG_DATE_FORMAT = "%Y-%m-%d %H:%M:%S"
MASK = "<masqué>"
XP_CACHE = "xp_table.json"
CATALOGUE_CACHE = "project_catalogue.json"
INTERRUPTED = 130
TRAJECTORY_FILE = "trajectory.jsonl"
DATES_FILE = "achievement_dates.json"
LOCK_FILE = ".sync.lock"
TRAJECTORY_KEYS = frozenset({"date", "level42", "system_level"})
# Options de `sync` : nom, puis arguments de `ArgumentParser.add_argument`.
OPTIONS = {
    "--env": {
        "type": Path,
        "default": ROOT / ".env",
        "metavar": "CHEMIN",
        "help": "fichier .env (défaut : .env à la racine du dépôt)",
    },
    "--sortie": {
        "type": Path,
        "default": DEFAULT_OUTPUT,
        "metavar": "CHEMIN",
        "help": "fichier state.js à écrire (défaut : data/state.js du dépôt)",
    },
    "--no-api": {
        "action": "store_true",
        "help": "ne pas consulter l'API 42, relire son cache",
    },
}


@dataclass(frozen=True)
class _Run:
    """Paramètres d'un lancement : fichiers et points d'injection des tests."""

    env_file: Path
    output: Path
    rules_path: Path
    open_browser: object
    api_base: str
    xp_loader: object
    catalogue_loader: object
    no_api: bool

    @property
    def cache_dir(self):
        return self.output.parent / "cache"

    @property
    def trajectory_file(self):
        return self.output.parent / "history" / TRAJECTORY_FILE


class _Redactor(logging.Filter):
    """Filtre de journal qui masque les textes à ne jamais écrire (secret, caches)."""

    def __init__(self):
        super().__init__()
        self.hidden = []

    def hide(self, *texts):
        """Ajoute des textes à masquer, les vides étant ignorés."""
        self.hidden.extend(str(text) for text in texts if str(text))

    def filter(self, record):
        text = record.getMessage()
        for hidden in self.hidden:
            text = text.replace(hidden, MASK)
        record.msg, record.args = text, None
        return True


@contextlib.contextmanager
def _journal():
    """Branche le journal horodaté sur l'erreur standard le temps d'un lancement.

    Yields:
        Le `_Redactor` du gestionnaire, pour y déclarer les textes à masquer.
    """
    handler = logging.StreamHandler(sys.stderr)
    handler.setFormatter(logging.Formatter(LOG_FORMAT, LOG_DATE_FORMAT))
    redactor = _Redactor()
    handler.addFilter(redactor)
    logger = logging.getLogger(LOG_ROOT)
    saved = (logger.level, logger.propagate)
    logger.addHandler(handler)
    logger.setLevel(logging.INFO)
    logger.propagate = False
    try:
        yield redactor
    finally:
        logger.removeHandler(handler)
        logger.setLevel(saved[0])
        logger.propagate = saved[1]


def _parse(argv):
    """Analyse les options de `sync` ; `argparse` quitte par `SystemExit` si invalides."""
    parser = argparse.ArgumentParser(prog=PROG, description="Synchronise l'état du Système.")
    for name, settings in OPTIONS.items():
        parser.add_argument(name, **settings)
    return parser.parse_args(argv)


def _log_source(result):
    """Journalise le statut et les volumes d'une source de `/professor`."""
    level = logging.WARNING if result.status == "unavailable" else logging.INFO
    LOGGER.log(
        level,
        "source %s : %s, %d lignes lues, %d rejetées, %d anomalies",
        result.name,
        result.status,
        result.read,
        result.rejected,
        len(result.anomalies),
    )
    if result.error:
        LOGGER.warning("source %s : %s", result.name, result.error)


def _read_professor(env):
    found = professor.read_professor(env["PROFESSOR_SUIVI_DIR"], env["IA_HISTORY_CSV"])
    for result in found.values():
        _log_source(result)
    return found


def _read_api(run, env):
    """Lit l'API 42 (consentement, repli sur le cache) ; son `error` n'est pas journalisé.

    Avec `--no-api`, seul le cache est relu.
    """
    cache_path = run.cache_dir / "api42.json"
    if run.no_api:
        result = api42.read_cached(cache_path)
    else:
        result = api42.read_api42(
            env,
            cache_path,
            open_browser=run.open_browser,
            api_base=run.api_base,
        )
    LOGGER.info(
        "source api42 : %s, %d éléments lus, %d rejetés, %d anomalies",
        result.status,
        result.read,
        result.rejected,
        len(result.anomalies),
    )
    return result


def _read_pinned(run, loader, pinned, label, cache_name):
    """Charge un fichier épinglé ; une erreur d'un résultat `ok` est un avertissement.

    Args:
        run: `_Run` du lancement.
        loader: chargeur de la signature de `load_xp_table` ou de `load_catalogue`.
        pinned: section de `rules.toml` (`url`, `commit`, `sha256`).
        label: nom du fichier pour le journal, texte.
        cache_name: nom du cache dans le dossier `cache/` de la sortie.

    Returns:
        Le résultat du chargeur.
    """
    result = loader(
        pinned["url"],
        pinned["commit"],
        pinned["sha256"],
        run.cache_dir / cache_name,
    )
    LOGGER.info("%s : %s", label, result.status)
    if result.error:
        LOGGER.warning("%s : %s", label, result.error)
    return result


def _trajectory_line(text):
    """Renvoie la ligne de trajectoire lue, ou la cause pour laquelle elle est refusée."""
    try:
        line = json.loads(text)
    except ValueError:
        return None, "JSON illisible"
    if not isinstance(line, dict) or set(line) != TRAJECTORY_KEYS:
        return None, "clés attendues : date, level42, system_level"
    try:
        date.fromisoformat(line["date"])
    except (TypeError, ValueError):
        return None, f"date {line['date']!r} illisible"
    for key in ("level42", "system_level"):
        number = line[key]
        if isinstance(number, bool) or not isinstance(number, (int, float)):
            return None, f"{key} : nombre attendu"
        if not math.isfinite(number) or number < 0:
            return None, f"{key} : nombre fini positif ou nul attendu"
    return line, None


def _read_trajectory(path):
    """Lit les lignes de trajectoire ; une ligne refusée devient une anomalie.

    Returns:
        Couple (tuple des lignes valides, tuple d'`Anomaly`).
    """
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        return (), ()
    except (OSError, UnicodeDecodeError) as error:
        cause = getattr(error, "strerror", None) or "octets non UTF-8"
        raise OSError(f"{path} : lecture impossible ({cause})") from None
    lines, anomalies = [], []
    for number, raw in enumerate(text.splitlines(), 1):
        if not raw.strip():
            continue
        line, cause = _trajectory_line(raw)
        if line is None:
            anomalies.append(Anomaly(path.name, number, "malformed_trajectory", cause))
        else:
            lines.append(line)
    LOGGER.info("trajectoire : %d lignes lues, %d rejetées", len(lines), len(anomalies))
    return tuple(lines), tuple(anomalies)


def _append_trajectory(path, lines):
    """Ajoute des lignes JSON en fin de fichier de trajectoire, dossier créé au besoin."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("a", encoding="utf-8") as handle:
        for line in lines:
            handle.write(json.dumps(line) + "\n")


def _warn_unrecorded_titles(entity, events):
    """Signale chaque titre acquis qu'aucun fait `titre` des événements n'enregistre.

    Args:
        entity: entité `titles` de l'état.
        events: résultat de lecture de la source `events`.
    """
    facts = events.facts if events.status == "ok" else ()
    recorded = {
        fact["value"]
        for fact in facts
        if fact["metric"] == TITLE_METRIC
    }
    for title in entity:
        if title["obtained"]["value"] is True and title["id"] not in recorded:
            LOGGER.warning("titre acquis sans fait : %s", title["id"])


def _prepare_output(run):
    """Crée le dossier de sortie avant toute lecture ; False (et journal) si impossible."""
    try:
        run.output.parent.mkdir(parents=True, exist_ok=True)
    except OSError as error:
        LOGGER.error("%s : %s", run.output.parent, error.strerror or error)
        return False
    return True


@contextlib.contextmanager
def output_lock(output_file):
    """Réserve le dossier de sortie à une seule synchronisation.

    Args:
        output_file: `Path` du fichier d'état, dont le dossier existe.

    Yields:
        True si le verrou est pris, False s'il est tenu par un autre lancement.
    """
    with open(output_file.parent / LOCK_FILE, "a+b") as handle:
        try:
            if os.name == "nt":
                import msvcrt

                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl

                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError:
            yield False
            return
        # La fermeture du fichier libère le verrou.
        yield True


def _synchronise(run, redactor):
    """Déroule une synchronisation complète ; rend le code de sortie."""
    rules = load_rules(run.rules_path)
    fingerprint = rules_fingerprint(run.rules_path)
    LOGGER.info("règles : %s chargées, empreinte %s", run.rules_path, fingerprint)
    env = check_env(load_env(run.env_file))
    redactor.hide(
        env["API42_CLIENT_SECRET"],
        run.cache_dir / "api42.json",
        run.cache_dir / XP_CACHE,
        run.cache_dir / CATALOGUE_CACHE,
    )
    if not _prepare_output(run):
        return 1
    with output_lock(run.output) as held:
        if not held:
            LOGGER.error("%s : une synchronisation est déjà en cours", run.output.parent)
            return 1
        return _write_state(run, rules, fingerprint, env)


def _write_state(run, rules, fingerprint, env):
    """Lit les sources, écrit l'état puis la trajectoire ; rend le code de sortie."""
    found = _read_professor(env)
    api = _read_api(run, env)
    dates_file = run.output.parent / DATES_FILE
    api = replace(
        api,
        achievements=achievement_dates.apply_dates(api.achievements, dates_file),
    )
    table = _read_pinned(run, run.xp_loader, rules["xp_table"], "table XP", XP_CACHE)
    catalogue = _read_pinned(
        run,
        run.catalogue_loader,
        rules["projects_catalogue"],
        "catalogue des projets 42",
        CATALOGUE_CACHE,
    )
    trajectory, malformed = _read_trajectory(run.trajectory_file)
    inputs = state_builder.Inputs(
        rules,
        fingerprint,
        found,
        api,
        table,
        catalogue,
        datetime.now(timezone.utc),
        trajectory,
        malformed,
        names.load_names(run.rules_path.parent / "names-en.toml"),
    )
    state, new_lines = state_builder.build_state(inputs)
    output.write(state, run.output)
    LOGGER.info("état écrit dans %s (%d anomalies)", run.output, len(state["anomalies"]))
    _warn_unrecorded_titles(state["titles"], found["events"])
    _append_trajectory(run.trajectory_file, new_lines)
    LOGGER.info("trajectoire : %d ligne(s) ajoutée(s)", len(new_lines))
    return 0


def run_sync(
    argv,
    *,
    open_browser=None,
    api_base=None,
    rules_path=None,
    xp_loader=None,
    catalogue_loader=None,
):
    """Lance une synchronisation.

    Args:
        argv: options après `sync` (`--env`, `--sortie`, `--no-api`), liste de textes.
        open_browser: fonction URL vers booléen ; `None` pour `webbrowser.open`.
        api_base: base de l'API 42 ; `None` pour l'API réelle.
        rules_path: chemin de `rules.toml` ; `None` pour celui du dépôt.
        xp_loader: de la signature de `xp_table.load_xp_table` ; `None` pour elle.
        catalogue_loader: de la signature de `project_catalogue.load_catalogue` ; `None`
            pour elle.

    Returns:
        0 si l'état est écrit ; 2 pour une option inconnue ; 130 si interrompue ;
        1 pour une erreur de configuration, de règles, d'écriture ou inattendue.
    """
    try:
        options = _parse(argv)
    except SystemExit as stop:
        return stop.code if isinstance(stop.code, int) else 2
    run = _Run(
        options.env,
        options.sortie.absolute(),
        Path(rules_path) if rules_path else DEFAULT_RULES,
        open_browser or webbrowser.open,
        api_base or api42.API_BASE,
        xp_loader or xp_table.load_xp_table,
        catalogue_loader or project_catalogue.load_catalogue,
        options.no_api,
    )
    with _journal() as redactor:
        try:
            return _synchronise(run, redactor)
        except (ConfigError, output.OutputError, OSError) as error:
            LOGGER.error("synchronisation interrompue : %s", error)
        except KeyboardInterrupt:
            LOGGER.error("synchronisation interrompue par l'utilisateur")
            return INTERRUPTED
        except Exception as error:
            LOGGER.error(
                "synchronisation interrompue, erreur inattendue %s : %s",
                type(error).__name__,
                error,
            )
    return 1
