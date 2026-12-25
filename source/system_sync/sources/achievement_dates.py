"""Dates d'obtention des achievements de 42, absentes de `/v2/me`.

Un fichier local facultatif les donne : `{"items": [{"id": ..., "obtained_on":
"AAAA-MM-JJ"}]}`. Absent, rien ne change ; illisible ou mal formé, un avertissement le
dit et les achievements restent sans date.
"""

import json
import logging
from datetime import date

LOGGER = logging.getLogger(__name__)


def _entry_date(entry):
    """Couple (identifiant en texte, date ISO) d'une entrée, `None` si elle est refusée."""
    if not isinstance(entry, dict) or entry.get("id") is None:
        return None
    text = entry.get("obtained_on")
    try:
        parsed = date.fromisoformat(text)
    except (TypeError, ValueError):
        return None
    if parsed.isoformat() != text:
        return None
    return str(entry["id"]), text


def _read_dates(path):
    """Dict identifiant vers date des entrées valides du fichier, vide s'il manque."""
    if not path.exists():
        return {}
    if not path.is_file():
        LOGGER.warning("%s : pas un fichier ordinaire, dates ignorées", path)
        return {}
    try:
        entries = json.loads(path.read_text(encoding="utf-8-sig"))["items"]
        if not isinstance(entries, list):
            raise TypeError("« items » n'est pas une liste")
    except (OSError, ValueError, KeyError, TypeError, RecursionError) as error:
        LOGGER.warning(
            "%s : illisible (%s : %s), dates ignorées",
            path,
            type(error).__name__,
            error,
        )
        return {}
    read = [_entry_date(entry) for entry in entries]
    refused = read.count(None)
    if refused:
        LOGGER.warning(
            "%s : %d entrée(s) sans identifiant ou sans date AAAA-MM-JJ, ignorée(s)",
            path,
            refused,
        )
    return dict(pair for pair in read if pair)


def _is_obtained(item):
    """Vrai pour un `obtained` booléen ou statué (cache relu) qui vaut `True`."""
    obtained = item["obtained"]
    return getattr(obtained, "value", obtained) is True


def apply_dates(achievements, path):
    """Date les achievements obtenus qui n'ont pas de date.

    Args:
        achievements: tuple de dicts de clés `id`, `obtained`, `obtained_on`, entre autres.
        path: `Path` du fichier de dates.

    Returns:
        Tuple dans le même ordre ; un élément daté est une copie, les autres sont intacts.
    """
    dates = _read_dates(path)
    return tuple(
        {**item, "obtained_on": dates[str(item["id"])]}
        if _is_obtained(item)
        and item["obtained_on"] is None
        and str(item["id"]) in dates
        else item
        for item in achievements
    )
