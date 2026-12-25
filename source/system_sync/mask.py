"""Chaînes masquées : lecture du fichier de masquage, recherche et remplacement.

Fichier de masquage : UTF-8, une chaîne par ligne, espaces de bord retirés, lignes vides
et lignes en # ignorées. La correspondance ignore la casse. Aucun message de ce module ne
cite une chaîne du masque ; `report` et `parse_options` servent aux commandes qui doivent
garantir la même chose pour leurs propres messages.
"""

import json
import re
import sys
import unicodedata
from pathlib import Path

MASK_FILE = Path("tools") / "snapshot-mask.txt"
MASKED = "[masqué]"


class MaskError(Exception):
    """Fichier de masquage inutilisable, ou sortie masquée invalide."""


def read_mask(path):
    """Lit les chaînes à masquer.

    Args:
        path: `Path` du fichier de masquage.

    Returns:
        Liste non vide des chaînes.

    Raises:
        MaskError: fichier absent ou spécial, illisible, hors UTF-8, sans aucune chaîne,
            ou chaîne avec guillemet, barre oblique inverse ou caractère de contrôle.
    """
    try:
        if not path.is_file():
            raise MaskError(f"{path} : masque absent, dossier ou fichier spécial")
        # `utf-8-sig` : une marque d'ordre des octets rendrait la première chaîne inopérante.
        lines = path.read_text(encoding="utf-8-sig").splitlines()
    except UnicodeDecodeError as error:
        raise MaskError(f"{path} : masque en encodage UTF-8 invalide") from error
    except OSError as error:
        raise MaskError(f"{path} : masque illisible ({error.strerror})") from error
    strings = []
    for number, line in enumerate(lines, start=1):
        text = line.strip()
        if not text or text.startswith("#"):
            continue
        if '"' in text or "\\" in text:
            raise MaskError(f"{path} : ligne {number}, guillemet ou barre oblique inverse")
        # Échappé dans le JSON de sortie, il y resterait sans être reconnu.
        if any(unicodedata.category(char) == "Cc" for char in text):
            raise MaskError(f"{path} : ligne {number}, caractère de contrôle")
        strings.append(text)
    if not strings:
        raise MaskError(f"{path} : masque sans aucune chaîne")
    return strings


def compile_mask(strings):
    """Motif qui trouve les chaînes, casse ignorée, les plus longues d'abord.

    Args:
        strings: liste non vide de chaînes.

    Returns:
        Motif compilé.
    """
    ordered = sorted(strings, key=len, reverse=True)
    return re.compile("|".join(map(re.escape, ordered)), re.IGNORECASE)


def find_lines(data, pattern):
    """Numéros (à partir de 1) des lignes de `data` qui portent une chaîne du masque.

    Args:
        data: texte, ou octets lus en UTF-8 (octets invalides remplacés).
        pattern: motif de `compile_mask`.

    Returns:
        Liste croissante de numéros de ligne.
    """
    text = data.decode("utf-8", errors="replace") if isinstance(data, bytes) else data
    if not pattern.search(text):
        return []
    lines = enumerate(text.split("\n"), start=1)
    return [number for number, line in lines if pattern.search(line)]


def mask_payload(payload, strings):
    """Remplace chaque occurrence des chaînes par [masqué] et revérifie le JSON.

    Args:
        payload: texte JSON de sortie.
        strings: liste non vide de chaînes, sans guillemet ni barre oblique inverse.

    Returns:
        (texte masqué, nombre d'occurrences masquées).

    Raises:
        MaskError: le texte masqué n'est plus du JSON.
    """
    masked, count = compile_mask(strings).subn(MASKED, payload)
    try:
        json.loads(masked)
    except ValueError as error:
        raise MaskError(f"JSON illisible après masquage : {error}") from error
    return masked, count


def report(message, pattern=None, stream=None):
    """Affiche un message après avoir masqué toute chaîne qu'il contiendrait.

    Args:
        message: texte à afficher, noms de fichiers compris.
        pattern: motif de `compile_mask`, `None` tant que le masque n'est pas lu.
        stream: flux de sortie, l'erreur standard par défaut.
    """
    if pattern is not None:
        message = pattern.sub(MASKED, message)
    # Un nom de fichier hors UTF-8 porte des substituts, que le flux refuserait.
    printable = message.encode("utf-8", errors="backslashreplace").decode("utf-8")
    print(printable, file=stream or sys.stderr)


def parse_options(parser, argv):
    """Analyse les options sans jamais répéter un argument reçu ni quitter le programme.

    Args:
        parser: `ArgumentParser` de la commande.
        argv: arguments, liste de textes.

    Returns:
        (options, `None`), ou (`None`, code de sortie) : 0 après l'aide, 2 sinon.
    """

    def refuse(_message):
        report(f"options invalides\n{parser.format_usage().rstrip()}")
        parser.exit(2)

    parser.error = refuse
    try:
        return parser.parse_args(argv), None
    except SystemExit as stop:
        return None, stop.code
