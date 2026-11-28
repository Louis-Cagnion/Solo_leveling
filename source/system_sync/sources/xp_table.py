"""Table XP de 42calculator (T5) : lecture épinglée, cache et interpolation (A17, A18, A22).

La table `{meta, levels: [{level, experience}]}` est lue par `pinned_file` (téléchargement
sans redirection, hash des octets bruts, cache et repli) ; sa forme est validée ici, sans
nombre magique. Aucune fonction publique ne lève. Dépendance décrite dans `EXTERNAL.md`.
"""

import math
from dataclasses import dataclass
from fractions import Fraction

from system_sync import model
from system_sync.interpolation import interpolate
from system_sync.sources.api42_profile import is_integer, is_number, preview
from system_sync.sources.pinned_file import (
    DEFAULT_MAX_BYTES,
    DEFAULT_TIMEOUT,
    PinnedError,
    load_pinned,
)

__all__ = [
    "XpTable",
    "XpTableResult",
    "level_for_xp",
    "load_xp_table",
    "xp_for_level",
]

MIN_LEVELS = 2
HALF = Fraction(1, 2)


@dataclass(frozen=True)
class XpTable:
    """Table XP validée.

    Args:
        levels: tuple de couples (niveau, XP) entiers, strictement croissants.
        url: URL épinglée d'où vient la table, texte.
        commit: commit épinglé de 42calculator, texte.
        sha256: empreinte hexadécimale des octets bruts, texte.
    """

    levels: tuple
    url: str
    commit: str
    sha256: str


@dataclass(frozen=True)
class XpTableResult:
    """Résultat de chargement de la table XP.

    Args:
        status: `ok` (réseau), `cache` (cache relu) ou `unavailable`.
        error: `None`, ou la cause avec l'URL, les deux hashes ou le chemin du cache.
        table: `XpTable`, ou `None` si `unavailable`.
    """

    status: str
    error: str | None = None
    table: XpTable | None = None


def _parse_entry(index, entry):
    """Valide un élément de `levels`.

    Args:
        index: position de l'élément, entier.
        entry: valeur lue, de n'importe quel type.

    Returns:
        Le couple (niveau, XP).

    Raises:
        PinnedError: autre chose qu'un objet, `level` ou `experience` absent ou non entier.
    """
    if not isinstance(entry, dict):
        raise PinnedError(f"levels[{index}] : objet attendu, reçu {preview(entry)}")
    for key in ("level", "experience"):
        if not is_integer(entry.get(key)):
            received = preview(entry.get(key))
            raise PinnedError(f"levels[{index}].{key} : entier attendu, reçu {received}")
    return entry["level"], entry["experience"]


def _parse_levels(data):
    """Valide la forme d'une table décodée.

    Args:
        data: JSON décodé, de n'importe quel type.

    Returns:
        Le tuple des couples (niveau, XP), strictement croissants dans les deux colonnes.

    Raises:
        PinnedError: `levels` absent, trop court, mal formé ou non strictement croissant.
    """
    entries = data.get("levels") if isinstance(data, dict) else None
    if not isinstance(entries, list):
        raise PinnedError(f"levels : liste attendue, reçu {preview(entries)}")
    if len(entries) < MIN_LEVELS:
        raise PinnedError(f"levels : {MIN_LEVELS} niveaux au moins, {len(entries)} reçu(s)")
    pairs = tuple(_parse_entry(index, entry) for index, entry in enumerate(entries))
    for index, (before, after) in enumerate(zip(pairs, pairs[1:]), start=1):
        for column, key in enumerate(("level", "experience")):
            if after[column] <= before[column]:
                cause = f"{after[column]} après {before[column]}"
                raise PinnedError(f"levels[{index}].{key} : non croissant ({cause})")
    return pairs


def load_xp_table(
    url,
    commit,
    sha256,
    cache_path,
    *,
    timeout=DEFAULT_TIMEOUT,
    max_bytes=DEFAULT_MAX_BYTES,
):
    """Charge la table XP épinglée, sinon relit le cache ; ne lève jamais.

    Args:
        url: URL de la table à l'adresse du commit épinglé, texte.
        commit: commit épinglé de 42calculator, texte.
        sha256: empreinte hexadécimale attendue des octets bruts, texte.
        cache_path: `Path` ou texte du cache, écrit en 0600 après un succès seulement.
        timeout: secondes de délai de chaque opération du socket, nombre positif.
        max_bytes: entier, octets au plus pour la réponse et pour le cache.

    Returns:
        `XpTableResult` : `ok` (cache écrit), `cache` (cache valide relu après un échec) ou
        `unavailable`.
    """
    found = load_pinned(
        "table XP",
        url,
        sha256,
        cache_path,
        lambda data: XpTable(_parse_levels(data), url, commit, sha256),
        timeout=timeout,
        max_bytes=max_bytes,
    )
    return XpTableResult(found.status, found.error, found.value)


def _refusal(result, value, code, noun):
    """Dit pourquoi une valeur ne se calcule pas, avant toute interpolation.

    Args:
        result: `XpTableResult`.
        value: niveau ou XP demandé, de n'importe quel type.
        code: code de raison d'une valeur qui n'est pas un nombre fini.
        noun: `niveau` ou `XP`, pour la raison.

    Returns:
        La `StatedValue` `unmeasurable`, ou `None` si le calcul est possible.
    """
    if result.table is None:
        reason = f"table XP indisponible : {result.error}"
        return model.unmeasurable(reason, "xp_table_unavailable")
    if not is_number(value):
        reason = f"{noun} {preview(value)} : nombre fini attendu"
        return model.unmeasurable(reason, code)
    return None


def _estimated(table, value, reason):
    """Crée une valeur estimée qui cite l'URL et le commit de la table.

    Args:
        table: `XpTable` utilisée.
        value: valeur calculée.
        reason: phrase française de l'interpolation.

    Returns:
        La `StatedValue` `estimated` de code `xp_interpolated`.
    """
    sources = (table.url, f"commit {table.commit}")
    return model.estimated(value, sources, reason, "xp_interpolated")


def xp_for_level(result, level):
    """XP d'un niveau décimal, interpolée entre les deux niveaux voisins.

    Args:
        result: `XpTableResult`.
        level: niveau, `int` ou `float` fini (tout autre type est refusé).

    Returns:
        `StatedValue` `estimated` de l'XP entière, arrondie à la moitié vers le haut ;
        `unmeasurable` (table indisponible ou niveau invalide) ; `insufficient` hors table.
    """
    refused = _refusal(result, level, "level_invalid", "niveau")
    if refused is not None:
        return refused
    found = interpolate(result.table.levels, level)
    if found is None:
        first, last = result.table.levels[0][0], result.table.levels[-1][0]
        reason = f"niveau {level} hors de la table (de {first} à {last})"
        return model.insufficient(reason, "level_out_of_table")
    reason = "XP interpolée linéairement entre deux niveaux de la table"
    return _estimated(result.table, math.floor(found + HALF), reason)


def level_for_xp(result, xp):
    """Niveau décimal d'une XP, fonction inverse de `xp_for_level`.

    Args:
        result: `XpTableResult`.
        xp: XP, `int` ou `float` fini (tout autre type est refusé).

    Returns:
        `StatedValue` `estimated` du niveau (float) ; `unmeasurable` (table indisponible ou
        XP invalide) ; `insufficient` hors table.
    """
    refused = _refusal(result, xp, "xp_invalid", "XP")
    if refused is not None:
        return refused
    points = tuple((points_xp, level) for level, points_xp in result.table.levels)
    found = interpolate(points, xp)
    if found is None:
        first, last = points[0][0], points[-1][0]
        reason = f"XP {xp} hors de la table (de {first} à {last})"
        return model.insufficient(reason, "xp_out_of_table")
    reason = "niveau interpolé linéairement entre deux niveaux de la table"
    return _estimated(result.table, float(found), reason)
