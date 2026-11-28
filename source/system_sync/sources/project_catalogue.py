"""Catalogue des projets 42 de 42calculator (T16, A4) : lecture épinglée et validation.

Le catalogue `{meta, projects: [{slug, name, difficulty, ...}]}` est lu par `pinned_file`
(téléchargement sans redirection, hash des octets bruts, cache et repli) ; sa forme est
validée ici et refusée en bloc au premier défaut. Aucune fonction publique ne lève.
Dépendance décrite dans `EXTERNAL.md`.
"""

from dataclasses import dataclass

from system_sync.sources.api42_profile import is_integer, preview
from system_sync.sources.pinned_file import (
    DEFAULT_MAX_BYTES,
    DEFAULT_TIMEOUT,
    PinnedError,
    load_pinned,
)

__all__ = [
    "CatalogueResult",
    "load_catalogue",
]


@dataclass(frozen=True)
class CatalogueResult:
    """Résultat de chargement du catalogue des projets 42.

    Args:
        status: `ok` (réseau), `cache` (cache relu) ou `unavailable`.
        error: `None`, ou la cause avec l'URL, les deux hashes ou le chemin du cache.
        projects: tuple de dicts `{slug, name, difficulty}` dans l'ordre du fichier, ou
            `None` si `unavailable`.
    """

    status: str
    error: str | None = None
    projects: tuple | None = None


def _parse_entry(index, entry):
    """Valide un élément de `projects`.

    Args:
        index: position de l'élément, entier.
        entry: valeur lue, de n'importe quel type.

    Returns:
        Le dict `{slug, name, difficulty}`.

    Raises:
        PinnedError: autre chose qu'un objet, `slug` ou `name` qui n'est pas un texte non
            vide, `difficulty` qui n'est pas un entier non négatif.
    """
    if not isinstance(entry, dict):
        raise PinnedError(f"projects[{index}] : objet attendu, reçu {preview(entry)}")
    for key in ("slug", "name"):
        value = entry.get(key)
        if not isinstance(value, str) or not value:
            cause = f"texte non vide attendu, reçu {preview(value)}"
            raise PinnedError(f"projects[{index}].{key} : {cause}")
    difficulty = entry.get("difficulty")
    if not is_integer(difficulty) or difficulty < 0:
        cause = f"entier non négatif attendu, reçu {preview(difficulty)}"
        raise PinnedError(f"projects[{index}].difficulty : {cause}")
    return {"slug": entry["slug"], "name": entry["name"], "difficulty": difficulty}


def _parse_projects(data):
    """Valide la forme d'un catalogue décodé.

    Args:
        data: JSON décodé, de n'importe quel type.

    Returns:
        Le tuple des dicts `{slug, name, difficulty}`, dans l'ordre du fichier.

    Raises:
        PinnedError: `projects` absent, non liste ou vide, élément mal formé, `slug` en
            double (le doublon et sa position sont nommés).
    """
    entries = data.get("projects") if isinstance(data, dict) else None
    if not isinstance(entries, list):
        raise PinnedError(f"projects : liste attendue, reçu {preview(entries)}")
    if not entries:
        raise PinnedError("projects : liste vide")
    projects = tuple(_parse_entry(index, entry) for index, entry in enumerate(entries))
    first = {}
    for index, project in enumerate(projects):
        slug = project["slug"]
        if slug in first:
            cause = f"déjà à projects[{first[slug]}].slug"
            raise PinnedError(f"projects[{index}].slug : doublon {slug!r} ({cause})")
        first[slug] = index
    return projects


def load_catalogue(
    url,
    commit,
    sha256,
    cache_path,
    *,
    timeout=DEFAULT_TIMEOUT,
    max_bytes=DEFAULT_MAX_BYTES,
):
    """Charge le catalogue épinglé, sinon relit le cache ; ne lève jamais.

    Args:
        url: URL du catalogue à l'adresse du commit épinglé, texte.
        commit: commit épinglé de 42calculator, texte ; contrôlé par `config.py`.
        sha256: empreinte hexadécimale attendue des octets bruts, texte.
        cache_path: `Path` ou texte du cache, écrit en 0600 après un succès seulement.
        timeout: secondes de délai de chaque opération du socket, nombre positif.
        max_bytes: entier, octets au plus pour la réponse et pour le cache.

    Returns:
        `CatalogueResult` : `ok` (cache écrit), `cache` (cache valide relu après un échec)
        ou `unavailable`.
    """
    found = load_pinned(
        "catalogue des projets 42",
        url,
        sha256,
        cache_path,
        _parse_projects,
        timeout=timeout,
        max_bytes=max_bytes,
    )
    return CatalogueResult(found.status, found.error, found.value)
