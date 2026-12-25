"""Point d'entrée `python3 -m system_sync <commande>` : aiguille vers la commande."""

import sys

from system_sync import mask_guard, publish, sync

COMMANDS = {
    "sync": sync.run_sync,
    "publish": publish.run_publish,
    "check-mask": mask_guard.run_check,
}
USAGE = (
    "utilisation : python3 -m system_sync sync [--env CHEMIN] [--sortie CHEMIN] "
    "[--no-api]\n"
    "              python3 -m system_sync publish [--state CHEMIN] [--output CHEMIN] "
    "[--mask CHEMIN]\n"
    "              python3 -m system_sync check-mask [--mask CHEMIN] "
    "(--staged | --message CHEMIN | --push)"
)


def main(argv):
    """Lance la commande nommée par `argv[0]` ; usage sur l'erreur standard sinon.

    Args:
        argv: arguments après le nom du module, liste de textes.

    Returns:
        Le code de sortie de la commande, ou 2 sans commande ou avec une inconnue.
    """
    if not argv or argv[0] not in COMMANDS:
        # L'argument reçu n'est pas recopié : il peut porter une chaîne masquée.
        print(f"commande absente ou inconnue\n{USAGE}", file=sys.stderr)
        return 2
    return COMMANDS[argv[0]](argv[1:])


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
