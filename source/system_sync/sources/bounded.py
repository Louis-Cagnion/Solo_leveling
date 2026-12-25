"""Lecture d'un corps HTTP bornée en taille et en durée totale (module feuille)."""

import time

CHUNK = 65_536
TOTAL_TIMEOUT = 60.0


def read_bounded(response, max_bytes, seconds=TOTAL_TIMEOUT):
    """Lit au plus `max_bytes + 1` octets, en `seconds` au plus au total.

    Le délai du socket ne borne que chaque lecture : un serveur qui envoie un octet de temps
    en temps le respecterait indéfiniment.

    Args:
        response: réponse HTTP ouverte, qui offre `read1`.
        max_bytes: entier, octets acceptés au plus.
        seconds: durée totale au plus.

    Returns:
        Les octets lus ; plus de `max_bytes` signale un corps trop gros.

    Raises:
        TimeoutError: durée totale dépassée.
    """
    deadline = time.monotonic() + seconds
    body = bytearray()
    while len(body) <= max_bytes:
        chunk = response.read1(min(CHUNK, max_bytes + 1 - len(body)))
        if not chunk:
            break
        body += chunk
        if time.monotonic() > deadline:
            raise TimeoutError(f"corps non terminé en {seconds} s")
    return bytes(body)
