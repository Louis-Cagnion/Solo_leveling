"""Lecteurs des sources de `/professor` (T3.b) : cartes, notions, relations, événements,
historique et projets. Les états et les attestations vivent dans `professor_etats.py`.

Lecture seule, sans réseau. Aucune fonction publique ne lève : une source illisible
devient un `SourceResult` indisponible, une ligne ou une carte rejetée devient une
`model.Anomaly`. Le moteur CSV vit dans `professor_csv.py`, les tableaux Markdown dans
`professor_markdown.py`.
"""

import os
from pathlib import Path

from system_sync.model import RELATION_STATUSES, Anomaly
from system_sync.sources.professor_csv import (
    Check,
    CsvSpec,
    SourceError,
    SourceResult,
    guarded,
    load_text,
    read_csv,
)
from system_sync.sources.professor_markdown import (
    NOTION_STATES,
    parse_card,
    parse_notions,
)
from system_sync.sources.professor_etats import read_attestations, read_states

__all__ = [
    "NOTION_STATES",
    "SourceError",
    "SourceResult",
    "read_cards",
    "read_events",
    "read_history",
    "read_notions",
    "read_professor",
    "read_projects",
    "read_relations",
]

AUTHORS = frozenset({"ia", "louis", "mixte", "lecture"})
FACT_LEVELS = frozenset({"débutant", "intermédiaire", "avancé", "transcendée"})
FACT_METRICS = frozenset({"niveau", "certification", "titre"})
PROJECT_FRAMES = frozenset({"perso", "pro"})
PROJECT_STATUSES = frozenset({"en cours", "livré", "abandonné"})
# Échecs de lecture d'une carte rangés en anomalie ; tout autre échec rend la source
# indisponible.
CARD_FAILURES = {
    "encoding": "bad_encoding",
    "empty": "missing_title",
    "os": "unreadable",
    "absent": "unreadable",
}


CSV_SPECS = {
    "relations": CsvSpec(
        name="relations",
        columns={
            "date": "date",
            "source": "source",
            "relation": "relation",
            "cible": "target",
            "statut": "status",
            "limite": "limit",
            "preuve": "proof",
        },
        checks=(Check("status", "statut", frozenset(RELATION_STATUSES), "unknown_status"),),
        unique=("source", "relation", "target"),
    ),
    "events": CsvSpec(
        name="events",
        columns={
            "date": "date",
            "session": "session",
            "domaine": "domain",
            "notion": "notion",
            "metrique": "metric",
            "valeur": "value",
            "contexte": "context",
            "forme_visuelle": "visual_form",
            "preuve": "proof",
        },
        checks=(
            Check("value", "niveau", FACT_LEVELS, "unknown_level", ("metric", "niveau")),
        ),
        fact_metrics=FACT_METRICS,
    ),
    "history": CsvSpec(
        name="history",
        columns={
            "date": "date",
            "projet": "project",
            "mode": "mode",
            "domaine": "domain",
            "notions": "notions",
            "auteur": "author",
            "preuve": "proof",
        },
        checks=(Check("author", "auteur", AUTHORS, "unknown_author"),),
        flag_suspect=True,
    ),
    "benches": CsvSpec(
        name="benches",
        columns={
            "date": "date",
            "domaine": "domain",
            "niveau": "level",
            "exercice": "name",
            "exercice_en": "name_en",
            "essais": "attempts",
            "motif": "reason",
            "motif_en": "reason_en",
            "minutes": "minutes",
        },
        checks=(
            Check(
                key="attempts",
                label="essais",
                allowed=frozenset(str(count) for count in range(1, 100)),
                kind="invalid_value",
            ),
            Check(
                key="minutes",
                label="minutes",
                allowed=frozenset(str(count) for count in range(1, 1000)),
                kind="invalid_value",
            ),
        ),
        optional=True,
    ),
    "projects": CsvSpec(
        name="projects",
        columns={
            "id": "id",
            "cadre": "frame",
            "statut": "status",
            "date": "date",
            "equivalent_42": "equivalent_42",
            "justification": "justification",
        },
        checks=(
            Check("frame", "cadre", PROJECT_FRAMES, "unknown_frame"),
            Check("status", "statut", PROJECT_STATUSES, "unknown_status"),
        ),
        optional=True,
        ordered=False,
    ),
}


def read_relations(path):
    """Lit `relations.csv` (7 champs).

    Args:
        path: chemin de `relations.csv`.

    Returns:
        Le `SourceResult` `relations`.
    """
    return read_csv(CSV_SPECS["relations"], path)


def read_events(path):
    """Lit `evenements.csv` (9 champs) et en tire les faits.

    Args:
        path: chemin de `evenements.csv`.

    Returns:
        Le `SourceResult` `events`.
    """
    return read_csv(CSV_SPECS["events"], path)


def read_history(path):
    """Lit `historique-ia.csv` (7 champs).

    Args:
        path: chemin de `historique-ia.csv`.

    Returns:
        Le `SourceResult` `history`.
    """
    return read_csv(CSV_SPECS["history"], path)


def read_projects(path):
    """Lit `projets.csv` (6 champs), facultatif.

    Args:
        path: chemin de `projets.csv`.

    Returns:
        Le `SourceResult` `projects`, de statut `absent` si le fichier manque.
    """
    return read_csv(CSV_SPECS["projects"], path)


def read_notions(path):
    """Lit `notions.md`.

    Args:
        path: chemin de `notions.md`.

    Returns:
        Le `SourceResult` `notions`.
    """
    return guarded("notions", path, parse_notions)


def list_cards(directory):
    """Liste les fichiers `.md` ordinaires d'un dossier, triés par nom.

    Args:
        directory: `Path` du dossier des cartes.

    Returns:
        La liste triée des `Path`.

    Raises:
        SourceError: dossier absent, illisible, qui n'en est pas un, ou sans carte.
    """
    try:
        if not directory.is_dir() and directory.exists():
            raise SourceError("os", f"{directory} : fichier au lieu d'un dossier")
        with os.scandir(directory) as entries:
            files = sorted(
                Path(entry.path)
                for entry in entries
                if entry.name.endswith(".md") and not entry.is_dir()
            )
    except FileNotFoundError as error:
        raise SourceError("absent", f"{directory} : absent") from error
    except OSError as error:
        raise SourceError("os", f"{directory} : {error.strerror}") from error
    except ValueError as error:
        raise SourceError("os", f"{str(directory)!r} : chemin invalide") from error
    if not files:
        raise SourceError("empty", f"{directory} : aucune carte .md")
    return files


def read_cards(directory):
    """Lit toutes les cartes d'un dossier, dans l'ordre alphabétique des fichiers.

    Args:
        directory: chemin du dossier `cartes/`.

    Returns:
        Le `SourceResult` `cards` (`id` d'une carte : son fichier sans `.md`) ;
        une carte rejetée est comptée et signalée.
    """
    directory = Path(str(directory))
    records, anomalies, taken = [], [], {}
    try:
        files = list_cards(directory)
        for path in files:
            label = f"{directory.name}/{path.name}"
            try:
                card, notes = parse_card(label, load_text(path), taken)
            except SourceError as error:
                if error.code not in CARD_FAILURES:
                    raise
                notes = [Anomaly(label, 1, CARD_FAILURES[error.code], str(error))]
                card = None
            anomalies.extend(notes)
            if card:
                records.append({**card, "id": path.stem})
    except SourceError as error:
        return SourceResult(
            name="cards",
            path=directory,
            status="unavailable",
            error=str(error),
        )
    return SourceResult(
        name="cards",
        path=directory,
        status="ok",
        records=tuple(records),
        anomalies=tuple(anomalies),
        read=len(files),
        rejected=len(files) - len(records),
    )


def read_professor(suivi_dir, history_csv):
    """Lit les huit sources de `/professor`.

    Args:
        suivi_dir: chemin du dossier du suivi (`cartes/`, `notions.md`, `relations.csv`,
            `evenements.csv`, `etats.csv`, `projets.csv` et `attestations.csv` facultatifs).
        history_csv: chemin de `historique-ia.csv`.

    Returns:
        Dict de huit `SourceResult`, clés `cards`, `notions`, `relations`, `events`,
        `history`, `projects`, `states` et `attestations`.
    """
    suivi = Path(suivi_dir)
    return {
        "cards": read_cards(suivi / "cartes"),
        "notions": read_notions(suivi / "notions.md"),
        "relations": read_relations(suivi / "relations.csv"),
        "events": read_events(suivi / "evenements.csv"),
        "history": read_history(history_csv),
        "projects": read_projects(suivi / "projets.csv"),
        "benches": read_csv(CSV_SPECS["benches"], suivi / "bancs.csv"),
        "states": read_states(suivi / "etats.csv"),
        "attestations": read_attestations(suivi / "attestations.csv"),
    }
