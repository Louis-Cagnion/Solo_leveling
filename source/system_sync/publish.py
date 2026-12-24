"""Commande `publish` (T15) : produit `public/state.js` à partir de `data/state.js`.

Ordre : masque, état (fichier, préfixe, JSON, schéma), état publiable (au moins une carte,
aucune source indisponible), projection sur la liste blanche `PUBLIC` et masquage, fichiers
suivis par Git, écriture atomique. Chaque refus laisse l'ancienne sortie intacte. La
commande ne fait ni commit ni push, et `sync` ne l'appelle jamais.
"""

import argparse
import json
import sys
from dataclasses import dataclass
from pathlib import Path

from system_sync import mask, mask_guard, output, public_text
from system_sync.sources.atomic_file import write_atomic

ROOT = Path(__file__).resolve().parents[2]
PROG = "python3 -m system_sync publish"
STATE_FILE = Path("data") / "state.js"
OUTPUT_FILE = Path("public") / "state.js"
DELIVERED = "livré"
PRO = "pro"
UNAVAILABLE = "unavailable"


class PublishError(Exception):
    """Publication refusée ; le message nomme la cause et le chemin."""


@dataclass(frozen=True)
class _Each:
    """Objet à clés libres dont chaque valeur suit `item`."""

    item: object


# Valeur copiée telle quelle : un scalaire ou une liste de scalaires, jamais un objet.
KEEP = "keep"
# Valeur statuée publiée, sans ses sources ni sa phrase de raison.
V = {"value": KEEP, "status": KEEP, "reason_code": KEEP}


def _keep(*keys):
    return dict.fromkeys(keys, KEEP)


# Liste blanche : toute clé absente n'est pas publiée.
PUBLIC = {
    "meta": _keep("schema_version"),
    "sources": [_keep("name", "status", "lines_read", "observed_at")],
    "level42": {
        "level": V,
        "xp": V,
        "target_xp": V,
        "projects": [{"name": KEEP, "xp": V}],
    },
    "system": {"xp": V, "level": V},
    "cards": [
        {
            **_keep("id", "name"),
            "rank": V,
            "next_rank": {
                **_keep("rank", "condition", "total", "tier", "at_least"),
                "progress": V,
                "bench": {
                    "ready": KEEP,
                    "requirements": [_keep("tier", "at_least", "value", "total")],
                },
            },
            "tiers": [_keep("name", "notions")],
            "has_certifications": KEEP,
            "bench_reports": [
                {
                    **_keep("date", "level"),
                    "exercises": [
                        _keep("name", "name_en", "attempts", "reason", "reason_en", "minutes")
                    ],
                }
            ],
            "certifications": [
                {
                    **_keep("code", "notions", "obtained_on"),
                    "obtained": V,
                    "accessible": V,
                },
            ],
            "coverage": {"tiers": [_keep("name", "measured", "total")]},
            "evaluated": KEEP,
        },
    ],
    "notions": _Each(
        {
            **_keep("label", "section", "card", "last_practice", "measured"),
            "state": V,
            "proofs": [_keep("kind", "source", "date")],
        },
    ),
    "relations": [_keep("source", "target", "kind", "status", "limit", "proof")],
    "projects": [{**_keep("name", "status"), "xp": V}],
    "titles": [
        {
            **_keep("id", "name", "scope", "condition", "target"),
            "obtained": V,
            "progress": V,
        },
    ],
    "rules": _keep(
        "proof_order",
        "excluded_states",
        "rank_d_threshold",
        "cert_threshold",
        "target_level",
    ),
    "achievements": {
        "complete": V,
        "items": [
            {
                **_keep("id", "name", "description", "obtained_on", "title"),
                "obtained": V,
            },
        ],
    },
    "names": {"en": _Each(KEEP)},
}


def _project(value, spec):
    """Réduit `value` à ce que `spec` autorise ; `None` reste `None`.

    Args:
        value: objet JSON d'un état valide.
        spec: nœud de `PUBLIC` : dict de clés, liste d'un nœud, `_Each` ou `KEEP`.

    Returns:
        La valeur publiable.

    Raises:
        PublishError: objet à la place d'une valeur simple, dont les clés échapperaient à
            la liste blanche.
    """
    if value is None:
        return None
    if spec == KEEP:
        items = value if isinstance(value, list) else [value]
        if any(isinstance(item, (dict, list)) for item in items):
            raise PublishError("objet imbriqué à la place d'une valeur simple")
        return value
    if isinstance(spec, list):
        return [_project(item, spec[0]) for item in value]
    if isinstance(spec, _Each):
        return {key: _project(item, spec.item) for key, item in value.items()}
    return {key: _project(value[key], node) for key, node in spec.items() if key in value}


def _published_projects(projects):
    """Projets livrés, ceux du cadre pro renommés dans l'ordre de l'état."""
    published, pro = [], 0
    for project in projects:
        if project["status"] != DELIVERED:
            continue
        if project["setting"] == PRO:
            pro += 1
            project = {**project, "name": f"Projet pro {pro}"}
        published.append(project)
    return published


def _readable_relation(relation):
    """Relation dont la preuve et la limite n'ont plus de référence de session."""
    return {
        **relation,
        "limit": public_text.readable_text(relation["limit"]),
        "proof": public_text.readable_text(relation["proof"]),
    }


def _selected(state):
    """Copie de l'état sans les entrées qui ne se publient pas."""
    level42 = state["level42"]
    gained = [project for project in level42["projects"] if project["xp"]["value"] != 0]
    return {
        **state,
        "level42": {**level42, "projects": gained},
        "projects": _published_projects(state["projects"]),
        "relations": [_readable_relation(item) for item in state["relations"]],
    }


def _read_state(path):
    """Lit un état publiable.

    Args:
        path: `Path` de `data/state.js`.

    Returns:
        L'état, valide, avec au moins une carte et aucune source indisponible.

    Raises:
        PublishError: fichier inutilisable, schéma non respecté ou état incomplet.
    """
    try:
        if not path.is_file():
            raise PublishError(f"{path} : état absent, dossier ou fichier spécial")
        text = path.read_text(encoding="utf-8")
        if not text.startswith(output.PREFIX):
            raise PublishError(f"{path} : préfixe {output.PREFIX!r} absent")
        state = json.loads(text.removeprefix(output.PREFIX).rstrip().removesuffix(";"))
    except OSError as error:
        raise PublishError(f"{path} : lecture impossible ({error.strerror})") from error
    except (ValueError, RecursionError) as error:
        cause = f"UTF-8 ou JSON illisible ({type(error).__name__})"
        raise PublishError(f"{path} : {cause}") from error
    problems = output.validate(state)
    if problems:
        # Chemins seuls : une valeur citée sous forme échappée tromperait le masquage.
        fields = ", ".join(where for where, _ in problems)
        raise PublishError(f"{path} : état invalide, champs fautifs : {fields}")
    if not state["cards"]:
        raise PublishError(f"{path} : aucune carte")
    names = [item["name"] for item in state["sources"] if item["status"] == UNAVAILABLE]
    if names:
        raise PublishError(f"{path} : source indisponible : {', '.join(names)}")
    return state


def _render(state, strings, path):
    """Projette et masque l'état.

    Args:
        state: état publiable.
        strings: chaînes du masque.
        path: `Path` de l'état, pour les messages.

    Returns:
        (octets du fichier publié, objet projeté, nombre d'occurrences masquées).

    Raises:
        PublishError: projection, sérialisation ou masquage impossible.
    """
    try:
        published = _project(_selected(state), PUBLIC)
        payload = json.dumps(published, indent=1, ensure_ascii=False, allow_nan=False)
        masked, count = mask.mask_payload(payload, strings)
        data = f"{output.PREFIX}{masked};\n".encode("utf-8")
    except (PublishError, mask.MaskError, ValueError) as error:
        raise PublishError(f"{path} : publication impossible : {error}") from error
    return data, published, count


def _summary(state, published, count):
    """Lignes de la sortie standard : masquage, comptes et date de l'état."""
    settings = [
        project["setting"]
        for project in state["projects"]
        if project["status"] == DELIVERED
    ]
    achievements = published["achievements"]["items"]
    obtained = sum(item["obtained"]["value"] is True for item in achievements)
    return [
        f"Masqué : {count} occurrence(s)",
        f"Cartes : {len(published['cards'])}",
        f"Notions : {len(published['notions'])}",
        f"Relations : {len(published['relations'])}",
        f"Projets 42 : {len(published['level42']['projects'])}",
        f"Projets perso : {len(settings) - settings.count(PRO)}",
        f"Projets pro : {settings.count(PRO)}",
        f"Achievements obtenus : {obtained} / {len(achievements)}",
        f"État du {state['meta']['generated_at']}",
    ]


def _publish(root, options, strings, pattern):
    """Enchaîne les contrôles qui suivent la lecture du masque, puis écrit.

    Args:
        root: `Path` de la racine du dépôt.
        options: options analysées (`state`, `output`).
        strings: chaînes du masque.
        pattern: motif des mêmes chaînes.

    Returns:
        Lignes à afficher.

    Raises:
        PublishError: contrôle refusé ou écriture impossible.
        mask_guard.GuardError: contrôle des fichiers suivis impossible.
    """
    state = _read_state(options.state)
    data, published, count = _render(state, strings, options.state)
    target = options.output.parent.resolve() / options.output.name
    found = mask_guard.scan_tracked(root.resolve(), target, pattern)
    if found:
        listed = "\n".join(f"chaîne masquée dans {occurrence}" for occurrence in found)
        raise PublishError(f"{listed}\n{options.output} : non écrit")
    problem = write_atomic(options.output, data)
    if problem:
        raise PublishError(problem)
    return [*_summary(state, published, count), f"Écrit : {options.output}"]


def _parser(root):
    parser = argparse.ArgumentParser(
        prog=PROG,
        description="Publie l'état du Système, réduit et masqué.",
        allow_abbrev=False,
    )
    files = {
        "--state": (STATE_FILE, "état à publier"),
        "--output": (OUTPUT_FILE, "fichier publié à écrire"),
        "--mask": (mask.MASK_FILE, "fichier de masquage"),
    }
    for name, (default, text) in files.items():
        parser.add_argument(
            name,
            type=Path,
            default=root / default,
            metavar="CHEMIN",
            help=f"{text} (défaut : {default} du dépôt)",
        )
    return parser


def run_publish(argv, *, root=None):
    """Commande `publish`.

    Args:
        argv: options de la commande, liste de textes.
        root: `Path` de la racine, `None` pour le dépôt de ce module.

    Returns:
        0 si le fichier est écrit, 1 pour un refus ou un échec, 2 pour des options
        invalides.
    """
    root = root or ROOT
    options, code = mask.parse_options(_parser(root), argv)
    if options is None:
        return code
    pattern = None
    try:
        strings = mask.read_mask(options.mask)
        pattern = mask.compile_mask(strings)
        lines = _publish(root, options, strings, pattern)
    except (mask.MaskError, mask_guard.GuardError, PublishError) as error:
        mask.report(f"publication refusée : {error}", pattern)
        return 1
    except Exception as error:
        # Le texte d'une exception imprévue pourrait citer une chaîne : type seul.
        mask.report(f"publication refusée : échec inattendu ({type(error).__name__})")
        return 1
    for line in lines:
        mask.report(line, pattern, sys.stdout)
    return 0
