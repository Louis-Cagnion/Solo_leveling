"""Table des noms anglais (T14, A27) : lecture de `names-en.toml` et entité `names`.

Le fichier TOML compte cinq tables optionnelles : `notions`, `cards`, `sections`, `tiers`
et `certifications` ; une section hors carte sans libellé reste en français, sans anomalie.
Un fichier absent, illisible ou invalide donne un résultat `unavailable` et une seule
anomalie : la synchronisation continue, la page affiche le français.
Aucune fonction publique ne lève.
"""

import logging
import stat
import tomllib
import unicodedata
from dataclasses import dataclass
from pathlib import Path

from system_sync.model import Anomaly

__all__ = [
    "NamesResult",
    "load_names",
    "names_entity",
]

LOGGER = logging.getLogger(__name__)
FILE = "config/names-en.toml"
MAX_BYTES = 1_048_576
MAX_LABEL = 200
TABLES = ("notions", "cards", "sections", "tiers", "certifications")
EM_DASH = chr(0x2014)
# Catégories Unicode sans glyphe : contrôle, format invisible, saut de ligne ou de bloc.
UNPRINTED = ("Cc", "Cf", "Zl", "Zp")
LABELS = {
    "notions": "notion",
    "cards": "carte",
        "tiers": "palier",
    "certifications": "certification",
}


@dataclass(frozen=True)
class NamesResult:
    """Résultat de lecture de la table des noms.

    Args:
        status: `ok` ou `unavailable`.
        table: dictionnaire plat identifiant vers libellé, vide si `unavailable`.
        error: `None`, ou la cause qui nomme le fichier, la table et la clé.
    """

    status: str
    table: dict
    error: str | None = None


class NamesError(Exception):
    """Fichier de noms refusé ; le message nomme l'élément fautif et la cause."""


def _read_text(path):
    """Lit le fichier ordinaire de 1 Mo au plus et le décode en UTF-8."""
    try:
        if not stat.S_ISREG(path.stat().st_mode):
            raise NamesError("n'est pas un fichier ordinaire")
        with path.open("rb") as handle:
            raw = handle.read(MAX_BYTES + 1)
    except (OSError, ValueError) as error:
        cause = getattr(error, "strerror", None) or str(error)
        raise NamesError(cause) from error
    if len(raw) > MAX_BYTES:
        raise NamesError(f"plus de {MAX_BYTES} octets")
    try:
        return raw.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        raise NamesError(f"octets non UTF-8 à la position {error.start}") from error


def _value_problem(value):
    """Cause pour laquelle `value` n'est pas un libellé valide, ou `None`."""
    if not isinstance(value, str):
        return "la valeur n'est pas un texte"
    if not value.strip():
        return "libellé vide"
    if len(value) > MAX_LABEL:
        return f"libellé de {len(value)} caractères, plafond {MAX_LABEL}"
    if EM_DASH in value:
        return "libellé avec un tiret cadratin"
    if any(unicodedata.category(char) in UNPRINTED for char in value):
        return "libellé avec un retour à la ligne, un caractère de contrôle ou invisible"
    return None


def _check_table(name, entries, table, owner):
    """Valide les entrées de la table `name` et les verse dans `table` et `owner`."""
    if name not in TABLES:
        raise NamesError(f"table inconnue {name!r}")
    if not isinstance(entries, dict):
        raise NamesError(f"table {name!r} : ce n'est pas une table")
    for key, value in entries.items():
        problem = _value_problem(value)
        if problem:
            raise NamesError(f"table {name!r}, clé {key!r} : {problem}")
        if key in owner:
            raise NamesError(
                f"clé {key!r} en double, dans les tables {owner[key]!r} et {name!r}"
            )
        owner[key] = name
        table[key] = value


def _parse(path):
    """Lit et valide `path` ; rend la table plate identifiant vers libellé."""
    try:
        data = tomllib.loads(_read_text(path))
    except tomllib.TOMLDecodeError as error:
        raise NamesError(f"TOML invalide, {error}") from error
    except RecursionError as error:
        raise NamesError("TOML trop imbriqué pour être lu") from error
    table, owner = {}, {}
    for name, entries in data.items():
        _check_table(name, entries, table, owner)
    return table


def load_names(path):
    """Lit `path` (TOML, 1 Mo au plus) ; ne lève jamais.

    Args:
        path: chemin de `names-en.toml`, `Path` ou texte.

    Returns:
        `NamesResult` : `ok` avec la table plate, ou `unavailable` avec la cause.
    """
    path = Path(path)
    try:
        table = _parse(path)
    except NamesError as error:
        LOGGER.warning("%s : table des noms anglais indisponible (%s)", path, error)
        return NamesResult("unavailable", {}, f"{path.name} : {error}")
    LOGGER.info("%s : %d libellé(s) lu(s)", path, len(table))
    return NamesResult("ok", table)


def _day_identifiers(notions, cards):
    """Dictionnaire identifiant vers genre, à la première apparition (ordre de l'entité)."""
    found = [(note_id, "notions") for note_id in notions]
    found += [(card["id"], "cards") for card in cards]
    named = {card.get("name") for card in cards}
    found += [
        (note["section"], "sections")
        for note in notions.values()
        if note.get("section")
        if note["section"] not in named
    ]
    found += [(tier["name"], "tiers") for card in cards for tier in card["tiers"]]
    found += [
        (cert["code"], "certifications")
        for card in cards
        for cert in card["certifications"]
    ]
    kinds = {}
    for identifier, kind in found:
        kinds.setdefault(identifier, kind)
    return kinds


def names_entity(result, notions, cards):
    """Construit l'entité `names` et les anomalies de traduction.

    Args:
        result: `NamesResult` de `load_names`.
        notions: dictionnaire de l'entité `notions`, clé = identifiant.
        cards: liste des entités de carte, avec `id`, `tiers` et `certifications`.

    Returns:
        Couple (`{"en": {identifiant: libellé}}`, tuple d'`Anomaly`).
    """
    if result.status != "ok":
        return {"en": {}}, (Anomaly(FILE, 1, "names_unavailable", result.error),)
    english, anomalies = {}, []
    for identifier, kind in _day_identifiers(notions, cards).items():
        if identifier in result.table:
            english[identifier] = result.table[identifier]
        elif kind != "sections":
            detail = f"{LABELS[kind]} {identifier} sans libellé anglais"
            anomalies.append(Anomaly(FILE, 1, "missing_translation", detail))
    ignored = len(set(result.table) - set(english))
    LOGGER.info("noms anglais : %d clé(s) ignorée(s), inconnues de /professor", ignored)
    return {"en": english}, tuple(anomalies)
