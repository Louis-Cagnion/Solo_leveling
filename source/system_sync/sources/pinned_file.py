"""Fichier JSON distant épinglé (T5, T16) : téléchargement, hash, cache et repli.

Le fichier est téléchargé sans suivre de redirection, avec un délai et un plafond de
taille. Son sha256, calculé sur les octets bruts, doit égaler l'épingle ; sa forme est
validée par le chargeur appelant. Après un succès, les octets reçus sont écrits
atomiquement dans le cache ; après un échec, le cache est relu avec les mêmes contrôles.
Aucune fonction publique ne lève.
"""

import hashlib
import http.client
import json
import logging
import os
import ssl
import stat
from dataclasses import dataclass
from urllib.error import HTTPError, URLError
from urllib.request import HTTPSHandler, Request, build_opener

from system_sync.sources.api42 import NoRedirect, digits, http_error
from system_sync.sources.api42_profile import preview
from system_sync.sources.atomic_file import write_atomic
from system_sync.sources.bounded import read_bounded

__all__ = [
    "DEFAULT_MAX_BYTES",
    "DEFAULT_TIMEOUT",
    "Pinned",
    "PinnedError",
    "load_pinned",
]

DEFAULT_TIMEOUT = 10.0
DEFAULT_MAX_BYTES = 1_048_576
LOGGER = logging.getLogger(__name__)


@dataclass(frozen=True)
class Pinned:
    """Résultat de chargement d'un fichier épinglé.

    Args:
        status: `ok` (réseau), `cache` (cache relu) ou `unavailable`.
        error: `None`, ou la cause avec l'URL, les deux hashes ou le chemin du cache.
        value: ce que rend `build`, ou `None` si `unavailable`.
    """

    status: str
    error: str | None = None
    value: object = None


class PinnedError(Exception):
    """Téléchargement, cache ou forme refusés ; le message nomme l'élément et la cause."""


def _read_body(response, url, max_bytes):
    """Lit le corps d'une réponse en refusant toute taille au-delà du plafond.

    Args:
        response: réponse HTTP ouverte.
        url: URL lue, texte, pour les messages.
        max_bytes: entier, octets au plus.

    Returns:
        Les octets bruts reçus.

    Raises:
        PinnedError: corps annoncé ou reçu au-delà de `max_bytes`.
    """
    declared = digits(response.headers.get("Content-Length"))
    if declared is not None and declared > max_bytes:
        raise PinnedError(f"{url} : corps annoncé de {declared} octets, plafond {max_bytes}")
    body = read_bounded(response, max_bytes)
    if len(body) > max_bytes:
        raise PinnedError(f"{url} : corps de plus de {max_bytes} octets")
    return body


def _download(url, timeout, max_bytes):
    """Télécharge `url` en GET, TLS vérifié, sans suivre aucune redirection.

    Args:
        url: URL du fichier, texte.
        timeout: secondes de délai de chaque opération du socket.
        max_bytes: entier, octets au plus.

    Returns:
        Les octets bruts reçus.

    Raises:
        PinnedError: statut HTTP d'échec, réseau coupé, délai dépassé ou corps trop gros.
    """
    # `build_opener` sait aussi lire `file://` : seul le web est admis.
    if not url.startswith(("https://", "http://")):
        raise PinnedError(f"{url} : adresse hors du web refusée")
    opener = build_opener(HTTPSHandler(context=ssl.create_default_context()), NoRedirect)
    try:
        with opener.open(Request(url), timeout=timeout) as response:
            return _read_body(response, url, max_bytes)
    except HTTPError as error:
        error.close()
        raise PinnedError(http_error(url, error.code)) from None
    except URLError as error:
        if isinstance(error.reason, TimeoutError):
            cause = f"aucune réponse en {timeout} s"
        else:
            cause = f"connexion impossible ({error.reason})"
    except TimeoutError:
        cause = f"réponse non terminée en {timeout} s"
    except (OSError, http.client.HTTPException) as error:
        cause = f"réponse interrompue ({type(error).__name__})"
    except (ValueError, TypeError) as error:
        refused = f"URL {preview(url)} ou délai {preview(timeout)}"
        cause = f"{refused} inutilisable ({type(error).__name__})"
    raise PinnedError(f"{url} : {cause}")


def _decode(body, pinned, build):
    """Vérifie le hash des octets bruts, décode le JSON puis construit la valeur.

    Args:
        body: octets bruts du fichier.
        pinned: sha256 hexadécimal épinglé, texte.
        build: fonction du JSON décodé vers la valeur, qui lève `PinnedError`.

    Returns:
        Ce que rend `build`.

    Raises:
        PinnedError: hash différent (les deux sont nommés), JSON invalide ou forme refusée.
    """
    digest = hashlib.sha256(body).hexdigest()
    if digest != pinned:
        raise PinnedError(f"sha256 reçu {digest}, épinglé {pinned}")
    try:
        data = json.loads(body)
    except json.JSONDecodeError as error:
        place = f"ligne {error.lineno}, colonne {error.colno}"
        raise PinnedError(f"JSON invalide ({place} : {error.msg})") from None
    except (ValueError, RecursionError) as error:
        raise PinnedError(f"JSON inexploitable ({type(error).__name__})") from None
    return build(data)


def _read_cache(path, max_bytes):
    """Lit les octets bruts du cache sans bloquer sur un fichier non ordinaire.

    `load_text` décode et retire le BOM : il fausserait le hash, d'où cette lecture brute.

    Args:
        path: `Path` ou texte du cache.
        max_bytes: entier, octets au plus.

    Returns:
        Les octets bruts.

    Raises:
        PinnedError: absent, non ordinaire, illisible, vide ou trop gros.
    """
    try:
        if not stat.S_ISREG(os.stat(path).st_mode):
            raise PinnedError("ni fichier ordinaire ni lisible")
        with os.fdopen(os.open(path, os.O_RDONLY | os.O_NONBLOCK), "rb") as handle:
            data = handle.read(max_bytes + 1)
    except FileNotFoundError:
        raise PinnedError("absent") from None
    except (TypeError, ValueError) as error:
        raise PinnedError(f"chemin invalide ({type(error).__name__})") from None
    except OSError as error:
        raise PinnedError(f"illisible ({error.strerror})") from None
    if not data:
        raise PinnedError("vide")
    if len(data) > max_bytes:
        raise PinnedError(f"plus de {max_bytes} octets")
    return data


def _write_cache(path, body):
    """Écrit les octets reçus atomiquement (voir `write_atomic`).

    Args:
        path: `Path` ou texte du cache ; son dossier est créé au besoin.
        body: octets bruts du fichier.

    Returns:
        `None` si écrit, sinon l'erreur qui nomme le chemin et la cause.
    """
    error = write_atomic(path, body)
    return None if error is None else f"cache {error}"


def _fall_back(noun, cause, cache_path, pinned, build, max_bytes):
    """Relit le cache après un échec, en le revérifiant comme une réponse du réseau.

    Args:
        noun: nom du fichier pour le journal, texte.
        cause: texte de l'échec, avec l'URL ou les deux hashes.
        cache_path: `Path` ou texte du cache, jamais réécrit ici.
        pinned: sha256 hexadécimal épinglé, texte.
        build: fonction du JSON décodé vers la valeur, qui lève `PinnedError`.
        max_bytes: entier, octets au plus.

    Returns:
        `Pinned` `cache` ou `unavailable` ; `error` dit la cause puis l'issue du cache.
    """
    LOGGER.warning("%s : %s", noun, cause)
    try:
        value = _decode(_read_cache(cache_path, max_bytes), pinned, build)
    except PinnedError as error:
        return Pinned("unavailable", f"{cause} ; cache {cache_path} : {error}")
    return Pinned("cache", f"{cause} ; cache {cache_path} relu", value)


def load_pinned(
    noun,
    url,
    sha256,
    cache_path,
    build,
    *,
    timeout=DEFAULT_TIMEOUT,
    max_bytes=DEFAULT_MAX_BYTES,
):
    """Charge un fichier JSON épinglé, sinon relit le cache ; ne lève jamais.

    Args:
        noun: nom du fichier pour le journal et les messages, texte.
        url: URL du fichier à l'adresse du commit épinglé, texte.
        sha256: empreinte hexadécimale attendue des octets bruts, texte.
        cache_path: `Path` ou texte du cache, écrit en 0600 après un succès seulement.
        build: fonction du JSON décodé vers la valeur, qui lève `PinnedError`.
        timeout: secondes de délai de chaque opération du socket, nombre positif.
        max_bytes: entier, octets au plus pour la réponse et pour le cache.

    Returns:
        `Pinned` : `ok` (cache écrit), `cache` (cache valide relu après un échec) ou
        `unavailable`.
    """
    try:
        body = _download(url, timeout, max_bytes)
    except PinnedError as error:
        return _fall_back(noun, str(error), cache_path, sha256, build, max_bytes)
    try:
        value = _decode(body, sha256, build)
    except PinnedError as error:
        cause = f"{noun} {url} : {error}"
        return _fall_back(noun, cause, cache_path, sha256, build, max_bytes)
    return Pinned("ok", _write_cache(cache_path, body), value)
