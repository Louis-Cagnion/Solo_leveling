"""Chaînes masquées : lecture du fichier de masquage, recherche et remplacement.

Fichier de masquage : UTF-8, une chaîne par ligne, espaces de bord retirés, lignes vides
et lignes en # ignorées. La correspondance ignore la casse. Aucun message de ce module ne
cite une chaîne du masque ; `report` et `parse_options` servent aux commandes qui doivent
garantir la même chose pour leurs propres messages.
"""

import codecs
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
        text = unicodedata.normalize("NFC", line.strip())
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
    """Motif qui trouve les chaînes, casse ignorée, à chaque position (chevauchements vus).

    Args:
        strings: liste non vide de chaînes.

    Returns:
        Motif compilé.
    """
    ordered = sorted(strings, key=len, reverse=True)
    return re.compile(f"(?=({'|'.join(map(re.escape, ordered))}))", re.IGNORECASE)


def mask_text(text, pattern):
    """Remplace par [masqué] chaque occurrence, les chaînes qui se chevauchent ensemble.

    Args:
        text: texte à masquer.
        pattern: motif de `compile_mask`.

    Returns:
        (texte masqué, nombre de passages masqués).
    """
    spans = []
    for found in pattern.finditer(text):
        start, end = found.start(1), found.end(1)
        if spans and start < spans[-1][1]:
            spans[-1][1] = max(spans[-1][1], end)
        else:
            spans.append([start, end])
    parts, last = [], 0
    for start, end in spans:
        parts += [text[last:start], MASKED]
        last = end
    return "".join([*parts, text[last:]]), len(spans)


def readings(data):
    """Lectures possibles d'un contenu : UTF-8, UTF-16 et Latin-1, formes composées.

    Args:
        data: texte, ou octets d'un fichier ou d'un objet Git.

    Returns:
        Liste de textes en forme NFC.
    """
    if isinstance(data, str):
        texts = [data]
    else:
        texts = [data.decode("utf-8", errors="replace")]
        if data.startswith((codecs.BOM_UTF16_LE, codecs.BOM_UTF16_BE)):
            texts.append(data.decode("utf-16", errors="replace"))
        elif b"\0" in data:
            texts += [
                data.decode(code, errors="replace")
                for code in ("utf-16-le", "utf-16-be")
            ]
        if "\ufffd" in texts[0]:
            texts.append(data.decode("latin-1"))
    return [unicodedata.normalize("NFC", text) for text in texts]


def find_lines(data, pattern):
    """Numéros (à partir de 1) des lignes de `data` qui portent une chaîne du masque.

    Args:
        data: texte, ou octets lus en UTF-8 (octets invalides remplacés).
        pattern: motif de `compile_mask`.

    Returns:
        Liste croissante de numéros de ligne.
    """
    found = set()
    for text in readings(data):
        if not pattern.search(text):
            continue
        lines = enumerate(text.split("\n"), start=1)
        found.update(number for number, line in lines if pattern.search(line))
    return sorted(found)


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
    composed = unicodedata.normalize("NFC", payload)
    masked, count = mask_text(composed, compile_mask(strings))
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
        message, _ = mask_text(unicodedata.normalize("NFC", message), pattern)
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
