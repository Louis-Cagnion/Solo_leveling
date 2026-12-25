"""Contrôles de valeurs communs aux sources et aux règles (module feuille)."""

import math
from datetime import date

# Plus ancienne date plausible d'une ligne de suivi.
DATE_MIN = date(2020, 1, 1)


def is_number(value):
    """Dit si une valeur est un nombre fini et représentable en flottant, booléens exclus.

    Args:
        value: valeur de n'importe quel type.

    Returns:
        True pour un `int` ou un `float` fini qui n'est pas un `bool`.
    """
    if not isinstance(value, (int, float)) or isinstance(value, bool):
        return False
    try:
        return math.isfinite(value)
    except OverflowError:  # entier trop grand pour un float
        return False
