"""Texte libre publié : retire les références de session que le visiteur ne connaît pas."""

import re

# Référence du suivi : `S22`, `S22/notion`, `S22/notion/M3` (mesure, question, principe,
# usage).
SESSION_REFERENCE = re.compile(
    r"S\d+(?:/[a-z0-9-]+(?:/(?:[MQ]\d+|principe|usage))?)?(?![\w-])",
)


def _unwrap_leading_group(text):
    """Retire la parenthèse ouvrante de tête et sa fermante, en gardant l'intérieur."""
    if not text.startswith("("):
        return text
    depth = 0
    for index, char in enumerate(text):
        depth += (char == "(") - (char == ")")
        if depth == 0:
            return text[1:index] + text[index + 1:]
    return text


def readable_text(text):
    """Texte sans sa référence de session de tête, `None` s'il ne reste rien de lisible.

    Exemples :
        "S13/linux-somme-de-controle/M1" -> None
        "S22 (noyau partagé)" -> "noyau partagé"
        "valable hors contexte" -> "valable hors contexte"

    Args:
        text: texte libre du suivi, ou `None`.

    Returns:
        Le texte à publier, ou `None`.
    """
    if not text:
        return None
    stripped = text.strip()
    reference = SESSION_REFERENCE.match(stripped)
    if reference is None:
        return stripped or None
    rest = stripped[reference.end():].lstrip(" /")
    return _unwrap_leading_group(rest).strip() or None
