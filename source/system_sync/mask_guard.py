"""Garde Git des chaînes masquées : commande `check-mask` et fichiers suivis.

`--staged` contrôle l'index, `--message` un fichier de message de commit et `--push` les
références que reçoit le hook `pre-push`. Un contrôle impossible (masque, `git`, entrée
inattendue) vaut refus. Les refus nomment `fichier:ligne` ou le commit, jamais la chaîne.

Pour une référence poussée, sont contrôlés : son nom distant, les étiquettes annotées, puis
les identités, le message, les noms et les contenus de chaque commit absent du distant. Sont
tenus pour présents sur le distant les objets annoncés par le hook et, quand le dépôt n'a
qu'un seul distant, ceux de ses références de suivi.
"""

import argparse
import os
import re
import stat
import subprocess
import sys
from pathlib import Path

from system_sync import mask

ROOT = Path(__file__).resolve().parents[2]
PROG = "python3 -m system_sync check-mask"
OBJECT_ID = re.compile(r"[0-9a-f]{40}|[0-9a-f]{64}")
GITLINK = "160000"
ABSENT = "000000"
# En-têtes faits d'empreintes, et date en fin d'identité : des chiffres sans identité.
HASH_HEADERS = (b"tree ", b"parent ", b"object ")
IDENTITY_DATE = re.compile(rb"^((?:author|committer|tagger) .*>) \d+ [+-]\d{4}$")
# Options communes aux deux comparaisons : une entrée par chemin, sans renommage.
RAW = ("-r", "-z", "--raw", "--no-renames", "--no-abbrev")


class GuardError(Exception):
    """Contrôle impossible : `git` en échec ou entrée inattendue."""


def run_git(root, *args, data=None):
    """Lance `git` sur `root`, objets réels (références de remplacement ignorées).

    Args:
        root: `Path` du dépôt.
        args: commande Git et ses arguments.
        data: octets passés sur l'entrée standard, vide par défaut.

    Returns:
        Les octets de la sortie standard.

    Raises:
        GuardError: `git` introuvable ou code non nul. Son erreur standard n'est pas
            reprise : un nom échappé y tromperait le masquage.
    """
    command = ["git", "--no-replace-objects", "-C", str(root), *args]
    try:
        done = subprocess.run(command, input=data or b"", capture_output=True)
    except OSError as error:
        raise GuardError(f"git impossible à lancer sous {root} : {error.strerror}") from error
    if done.returncode != 0:
        raise GuardError(f"git {args[0]} en échec (code {done.returncode}) sous {root}")
    return done.stdout


def _split_names(output):
    """Éléments d'une sortie `-z`, en textes qui gardent les octets hors UTF-8."""
    return [os.fsdecode(item) for item in output.split(b"\0") if item]


def _content(path):
    """Contenu publié d'un fichier suivi : la cible pour un lien, `None` sans contenu.

    Args:
        path: `Path` dans la copie de travail.

    Returns:
        Octets, ou `None` pour un fichier absent du disque ou un sous-module.
    """
    try:
        mode = path.lstat().st_mode
        if stat.S_ISLNK(mode):
            return os.fsencode(os.readlink(path))
        if stat.S_ISREG(mode):
            return path.read_bytes()
    except FileNotFoundError:
        return None
    except OSError as error:
        raise GuardError(f"{path} : lecture impossible ({error.strerror})") from error
    if stat.S_ISDIR(mode):
        return None
    raise GuardError(f"{path} : fichier spécial, contrôle impossible")


def scan_tracked(root, excluded, pattern):
    """Cherche le masque dans les noms et les contenus des fichiers suivis.

    Args:
        root: `Path` résolu du dépôt.
        excluded: `Path` résolu du fichier à ne pas contrôler.
        pattern: motif de `mask.compile_mask`.

    Returns:
        Liste de `fichier:ligne`, ou `nom de fichier fichier`.

    Raises:
        GuardError: `git` en échec ou fichier illisible.
    """
    found = []
    for name in _split_names(run_git(root, "ls-files", "-z")):
        path = root / name
        if path == excluded:
            continue
        if pattern.search(name):
            found.append(f"nom de fichier {name}")
        data = _content(path)
        if data is not None:
            found += [f"{name}:{line}" for line in mask.find_lines(data, pattern)]
    return found


def _changes(output):
    """Fichiers ajoutés ou modifiés d'une comparaison `--raw -z`, simple ou combinée.

    Args:
        output: octets de `git diff` ou `git diff-tree`.

    Returns:
        Liste de (chemin, mode, empreinte) du côté nouveau, suppressions exclues.
    """
    fields = _split_names(output)
    changes = []
    for header, name in zip(fields[::2], fields[1::2], strict=True):
        parents = len(header) - len(header.lstrip(":"))
        values = header.lstrip(":").split()
        mode, identifier = values[parents], values[2 * parents + 1]
        if mode != ABSENT:
            changes.append((name, mode, identifier))
    return changes


def _read_objects(root, identifiers):
    """Types et contenus des objets, dans l'ordre demandé.

    Args:
        root: `Path` du dépôt.
        identifiers: liste d'empreintes d'objets présents.

    Returns:
        Liste de (type, octets).

    Raises:
        GuardError: `git` en échec ou objet absent.
    """
    if not identifiers:
        return []
    request = "".join(f"{identifier}\n" for identifier in identifiers).encode()
    output = run_git(root, "cat-file", "--batch", data=request)
    objects, start = [], 0
    for identifier in identifiers:
        end = output.index(b"\n", start)
        header = output[start:end].split()
        if len(header) != 3:
            raise GuardError(f"objet {identifier} absent sous {root}")
        size = int(header[2])
        objects.append((header[1].decode(), output[end + 1:end + 1 + size]))
        start = end + size + 2
    return objects


def _scan_changes(root, changes, pattern, prefix=""):
    """Cherche le masque dans les noms et les contenus d'une liste de `_changes`."""
    found = [
        f"{prefix}nom de fichier {name}"
        for name, _, _ in changes
        if pattern.search(name)
    ]
    # Un sous-module n'a pas de contenu dans ce dépôt.
    files = [change for change in changes if change[1] != GITLINK]
    objects = _read_objects(root, [identifier for _, _, identifier in files])
    for (name, _, _), (_, data) in zip(files, objects):
        found += [f"{prefix}{name}:{line}" for line in mask.find_lines(data, pattern)]
    return found


def _check_staged(root, pattern):
    output = run_git(root, "diff", "--cached", "--diff-filter=ACMT", *RAW)
    return _scan_changes(root, _changes(output), pattern)


def _check_message(path, pattern):
    try:
        data = path.read_bytes()
    except OSError as error:
        raise GuardError(f"{path} : message illisible ({error.strerror})") from error
    return [f"{path}:{line}" for line in mask.find_lines(data, pattern)]


def _written_text(data):
    """Ce qu'une personne a écrit dans un objet commit ou étiquette : identités, message."""
    headers, separator, message = data.partition(b"\n\n")
    kept = [
        IDENTITY_DATE.sub(rb"\1", line)
        for line in headers.split(b"\n")
        if not line.startswith(HASH_HEADERS)
    ]
    return b"\n".join(kept) + separator + message


def _check_commit(root, commit, pattern):
    """Message, noms et contenus nouveaux d'un commit."""
    label = f"commit {commit[:12]}"
    [(_, data)] = _read_objects(root, [commit])
    found = []
    if mask.find_lines(_written_text(data), pattern):
        found.append(f"{label} : identité ou message")
    # `-c` : pour une fusion, seuls les fichiers qui diffèrent de tous les parents.
    output = run_git(root, "diff-tree", "--root", "--no-commit-id", "-c", *RAW, commit)
    return found + _scan_changes(root, _changes(output), pattern, f"{label} : ")


def _check_tip(root, identifier, pattern):
    """Suit les étiquettes annotées d'un objet poussé et contrôle ce qui n'est pas commit.

    Args:
        root: `Path` du dépôt.
        identifier: empreinte de l'objet poussé.
        pattern: motif de `mask.compile_mask`.

    Returns:
        (occurrences, empreinte du commit atteint ou `None`).
    """
    found = []
    [(kind, data)] = _read_objects(root, [identifier])
    while kind == "tag":
        if mask.find_lines(_written_text(data), pattern):
            found.append(f"étiquette {identifier[:12]} : identité ou message")
        identifier = data.split()[1].decode()
        [(kind, data)] = _read_objects(root, [identifier])
    if kind == "commit":
        return found, identifier
    label = f"objet {identifier[:12]}"
    if kind == "blob":
        found += [f"{label}:{line}" for line in mask.find_lines(data, pattern)]
        return found, None
    changes = []
    for entry in _split_names(run_git(root, "ls-tree", "-r", "-z", identifier)):
        header, name = entry.split("\t", 1)
        mode, _, blob = header.split()
        changes.append((name, mode, blob))
    return found + _scan_changes(root, changes, pattern, f"{label} : "), None


def _pushed_references(lines):
    """Lignes du hook `pre-push`, suppressions de référence exclues.

    Args:
        lines: texte reçu sur l'entrée standard.

    Returns:
        Liste de (empreinte locale, référence distante, empreinte distante).

    Raises:
        GuardError: ligne qui n'a pas la forme attendue.
    """
    references = []
    for number, line in enumerate(lines.splitlines(), start=1):
        fields = line.split()
        if (len(fields) != 4
                or not all(map(OBJECT_ID.fullmatch, fields[1::2]))):
            raise GuardError(f"entrée de pre-push inattendue à la ligne {number}")
        _, local, reference, remote = fields
        if local.strip("0"):
            references.append((local, reference, remote))
    return references


def _known_objects(root, identifiers):
    """Empreintes présentes dans le dépôt local, empreintes nulles écartées."""
    wanted = [identifier for identifier in identifiers if identifier.strip("0")]
    if not wanted:
        return []
    request = "".join(f"{identifier}\n" for identifier in wanted).encode()
    output = run_git(root, "cat-file", "--batch-check", data=request).decode()
    return [
        identifier
        for identifier, line in zip(wanted, output.splitlines(), strict=True)
        if not line.endswith(" missing")
    ]


def _check_push(root, lines, pattern):
    """Contrôle tout ce que les références poussées apportent au distant."""
    references = _pushed_references(lines)
    found, commits = [], []
    for local, reference, _ in references:
        if pattern.search(reference):
            found.append(f"nom de la référence {reference}")
        occurrences, commit = _check_tip(root, local, pattern)
        found += occurrences
        if commit:
            commits.append(commit)
    if not commits:
        return found
    excluded = _known_objects(root, [remote for _, _, remote in references])
    remotes = run_git(root, "remote").decode().split()
    # Avec plusieurs distants, leurs références ne disent rien de celui qui reçoit.
    if len(remotes) == 1:
        excluded.append(f"--remotes={remotes[0]}")
    output = run_git(root, "rev-list", *commits, "--not", *excluded, "--")
    for commit in output.decode().split():
        found += _check_commit(root, commit, pattern)
    return found


def _parser(root):
    parser = argparse.ArgumentParser(
        prog=PROG,
        description="Refuse les chaînes masquées dans Git.",
        allow_abbrev=False,
    )
    parser.add_argument(
        "--mask",
        type=Path,
        default=root / mask.MASK_FILE,
        metavar="CHEMIN",
        help="fichier de masquage (défaut : tools/snapshot-mask.txt du dépôt)",
    )
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--staged", action="store_true", help="contrôler l'index")
    mode.add_argument(
        "--message",
        type=Path,
        metavar="CHEMIN",
        help="contrôler un fichier de message de commit",
    )
    mode.add_argument(
        "--push",
        action="store_true",
        help="contrôler les références lues du hook pre-push",
    )
    return parser


def run_check(argv, *, root=None, stdin=None):
    """Commande `check-mask`.

    Args:
        argv: options de la commande, liste de textes.
        root: `Path` de la racine, `None` pour le dépôt de ce module.
        stdin: flux texte des lignes de `pre-push`, `None` pour l'entrée standard.

    Returns:
        0 sans occurrence, 1 avec une occurrence ou un contrôle impossible, 2 pour des
        options invalides.
    """
    root = root or ROOT
    options, code = mask.parse_options(_parser(root), argv)
    if options is None:
        return code
    pattern = None
    try:
        pattern = mask.compile_mask(mask.read_mask(options.mask))
        if options.staged:
            found = _check_staged(root, pattern)
        elif options.push:
            found = _check_push(root, (stdin or sys.stdin).read(), pattern)
        else:
            found = _check_message(options.message, pattern)
    except (mask.MaskError, GuardError) as error:
        mask.report(f"contrôle impossible : {error}", pattern)
        return 1
    except Exception as error:
        # Le texte d'une exception imprévue pourrait citer une chaîne : type seul.
        mask.report(f"contrôle impossible : échec inattendu ({type(error).__name__})")
        return 1
    for occurrence in found:
        mask.report(f"refus : chaîne masquée dans {occurrence}", pattern)
    return 1 if found else 0
