"""Couverture des cartes et « non évalué » (S2) : fonctions pures, sans lecture de source.

La couverture compte, par palier, les notions dont `etats.csv` porte une mesure (colonne
`mesuree`, jamais recalculée depuis l'état). Une carte est « non évaluée » tant que la moitié
par excès de son palier débutant n'est pas mesurée, sauf si un fait `niveau` la juge.
Aucune fonction publique ne lève : une entrée inutilisable donne le repli le plus prudent.
"""

from system_sync.rules.guard import never_raises

BEGINNER = "Débutant"
LEVEL_METRIC = "niveau"
# Valeurs de `niveau` qui valent au moins « débutant » (A9).
LEVELS = frozenset({"débutant", "intermédiaire", "avancé", "transcendée"})


def _no_coverage(error):
    """Valeur de repli de `card_coverage` : aucun palier."""
    return {"tiers": []}


def _not_assessed(error):
    """Valeur de repli de `card_evaluated` : carte non évaluée."""
    return False


def _measured_ids(states):
    """Renvoie l'ensemble des identifiants dont l'enregistrement a `measured` vrai."""
    return {
        state["id"]
        for state in states
        if isinstance(state, dict)
        if state.get("measured") is True
    }


def _distinct(ids):
    """Renvoie les identifiants d'un palier sans doublon, dans l'ordre."""
    return list(dict.fromkeys(ids))


@never_raises(_no_coverage)
def card_coverage(card, states):
    """Compte les notions mesurées de chaque palier d'une carte.

    Args:
        card: enregistrement de `read_cards(...).records` (`tiers`).
        states: enregistrements de `read_states(...).records` (`id`, `measured`).

    Returns:
        `{"tiers": [{name, measured, total}]}`, un élément par palier dans l'ordre de la
        carte, `name` en minuscules ; une notion absente de `states` compte au total sans
        être mesurée. Aucun pourcentage.
    """
    measured = _measured_ids(states)
    tiers = []
    for name, ids in card["tiers"].items():
        distinct = _distinct(ids)
        tiers.append(
            {
                "name": name.lower(),
                "measured": sum(note_id in measured for note_id in distinct),
                "total": len(distinct),
            }
        )
    return {"tiers": tiers}


def _has_level_fact(card, facts):
    """Dit si un fait `niveau` de la carte vaut au moins « débutant »."""
    return any(
        fact.get("metric") == LEVEL_METRIC
        and fact.get("domain") == card["name"]
        and fact.get("value") in LEVELS
        for fact in facts
        if isinstance(fact, dict)
    )


@never_raises(_not_assessed)
def card_evaluated(card, states, facts):
    """Dit si une carte est évaluée : assez mesurée, ou jugée par un fait `niveau`.

    Args:
        card: enregistrement de `read_cards(...).records` (`name`, `tiers`).
        states: enregistrements de `read_states(...).records` (`id`, `measured`).
        facts: `read_events(...).facts`, ou `None`.

    Returns:
        `True` si un fait `niveau` de la carte vaut au moins « débutant », ou si la moitié
        par excès du palier débutant est mesurée ; `False` sinon, palier vide compris.
    """
    if _has_level_fact(card, facts or ()):
        return True
    ids = _distinct(card["tiers"].get(BEGINNER, ()))
    measured = _measured_ids(states)
    count = sum(note_id in measured for note_id in ids)
    return bool(ids) and count >= (len(ids) + 1) // 2
