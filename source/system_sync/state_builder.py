"""Construction de l'état de `sync` : les 14 entités, depuis les sources déjà lues.

Aucune lecture ni écriture ici. Une source `unavailable` (`notions.md`, `projets.csv`)
rend `unmeasurable` ce qui en dépend, jamais 0 ni `none`.
"""

from dataclasses import dataclass
from datetime import datetime

from system_sync import names, notion_labels
from system_sync.config import ConfigError
from system_sync.model import Anomaly, StatedValue, observed, unmeasurable
from system_sync.rules import calibration, network, ranks, titles
from system_sync.rules import xp as xp_rules
from system_sync.sources import xp_table

NOTIONS_UNREADABLE = "notions.md illisible : état des notions inconnu"
NOTIONS_CODE = "card_unmeasurable"
PROJECTS_UNREADABLE = "projets.csv illisible : XP perso et pro inconnue"
PROJECTS_CODE = "xp_invalid"


@dataclass(frozen=True)
class Inputs:
    """Tout ce que lit une synchronisation, prêt pour la construction de l'état."""

    rules: dict
    fingerprint: str
    found: dict
    api: object
    table: object
    catalogue: object
    now: datetime
    trajectory: tuple
    trajectory_anomalies: tuple
    names: object

    @property
    def day(self):
        return self.now.date()


def _plain(value):
    """Rend la forme JSON d'une valeur : valeurs statuées, anomalies, tuples et dicts."""
    if isinstance(value, (StatedValue, Anomaly)):
        return value.to_dict()
    if isinstance(value, dict):
        return {key: _plain(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [_plain(item) for item in value]
    return value


def _facts(found):
    events = found["events"]
    return events.facts if events.status == "ok" else None


def _placement(cards):
    """Associe chaque identifiant de notion à (identifiant de carte, palier en minuscules)."""
    return {
        note_id: (card["id"], tier.lower())
        for card in cards
        for tier, ids in card["tiers"].items()
        for note_id in ids
    }


def _notion_entry(note_id, note, placement, lowest, labels):
    """Monte une notion.

    Sans ligne dans `notions.md`, elle est au plus bas état ; avec `lowest` à `None`
    (source illisible), son état n'est pas mesuré.
    """
    if lowest is None:
        state = unmeasurable(NOTIONS_UNREADABLE, NOTIONS_CODE)
    else:
        state = observed(note.get("state", lowest), ("notions",))
    card, tier = placement.get(note_id, (None, None))
    return {
        "label": labels[note_id],
        "section": note.get("section"),
        "state": state,
        "goal": note.get("objective") or None,
        "card": card,
        "tier": tier,
        "last_practice": note.get("last_practice"),
    }


def _notions_entity(notions, cards, rules, labels, readable):
    """Notions de `notions.md`, puis celles que seules les cartes citent."""
    placement = _placement(cards)
    known = {note["id"]: note for note in notions}
    lowest = rules["states"]["order"][0] if readable else None
    ids = [*known, *(note_id for note_id in placement if note_id not in known)]
    return {
        note_id: _notion_entry(note_id, known.get(note_id, {}), placement, lowest, labels)
        for note_id in ids
    }


def _notions_readable(found):
    return found["notions"].status != "unavailable"


def _card_entity(card, inputs, notions, cards):
    """Construit une carte ; le rang suivant n'est lu que si le rang est mesuré.

    Sans `notions.md` lisible, le rang et l'accès aux certifications ne sont pas mesurés.
    """
    rules, facts = inputs.rules, _facts(inputs.found)
    rank = ranks.rank_card(card, notions, facts, rules)
    certifications = ranks.card_certifications(card, cards, notions, facts, rules)
    if not _notions_readable(inputs.found):
        rank = unmeasured = unmeasurable(NOTIONS_UNREADABLE, NOTIONS_CODE)
        certifications = [{**item, "accessible": unmeasured} for item in certifications]
    following = None
    if rank.status != "unmeasurable":
        following = ranks.next_rank(card, notions, facts, rules)
    return {
        "id": card["id"],
        "name": card["name"],
        "rank": rank,
        "next_rank": following,
        "tiers": [
            {"name": tier.lower(), "notions": list(ids)}
            for tier, ids in card["tiers"].items()
        ],
        "has_certifications": card["has_certifications"],
        "certifications": certifications,
    }


def _relations_entity(kept):
    return [
        {
            "source": relation["source"],
            "target": relation["target"],
            "kind": relation["relation"],
            "status": relation["status"],
            "limit": relation["limit"] or None,
            "proof": relation["proof"] or None,
        }
        for relation in kept
    ]


def _title_progress(obtained, progress):
    """Valeur statuée de progression : le courant du titre, ou la raison de l'absence."""
    if progress is not None:
        return StatedValue(progress["current"], obtained.status, obtained.sources)
    if obtained.status == "unmeasurable":
        return obtained
    return unmeasurable("progression non mesurable", "card_unmeasurable")


def _titles_entity(inputs, level, card_ranks):
    configured = inputs.rules["titles"]
    found = titles.school_titles(level, card_ranks, _facts(inputs.found), inputs.rules)
    entity = []
    for item in found:
        spec = configured[item["id"]]
        progress = item["progress"]
        entity.append(
            {
                "id": item["id"],
                "name": item.get("name", item["id"]),
                "scope": spec["scope"],
                "condition": spec["condition"].format(**spec),
                "obtained": item["obtained"],
                "progress": _title_progress(item["obtained"], progress),
                "target": None if progress is None else progress["target"],
            }
        )
    return entity


def _achievements_entity(api):
    """Entité `achievements` du schéma : liste complète et éléments aux identifiants texte."""
    entity = titles.achievements_entity(api.achievements, api.complete)
    return {
        "complete": entity["complete"],
        "items": [{**item, "id": str(item["id"])} for item in entity["items"]],
    }


def _validated(api):
    """Projets 42 validés, ou `None` si l'API n'a rien donné (ni lecture ni cache)."""
    return None if api.status == "unavailable" else api.projects


def _project_inputs(found):
    """Renvoie (projets, historique) pour les règles.

    Les projets valent `None` si `projets.csv` est absent (A5) ; illisible, il ne donne
    aucun enregistrement et `_system` ne mesure pas ce qui en dépend. L'historique vaut
    `None` dès qu'il n'est pas lu.
    """
    projects, history = found["projects"], found["history"]
    return (
        None if projects.status == "absent" else projects.records,
        history.records if history.status == "ok" else None,
    )


def _rules_entity(rules):
    states = rules["states"]
    order = [name for name in states["order"][1:] if name not in states["excluded"]]
    return {
        "proof_order": order,
        "excluded_states": list(states["excluded"]),
        "rank_d_threshold": _rule(rules, "ranks", "D", "fallback_at_least"),
        "cert_threshold": states["cert_ready_at_least"],
        "target_level": rules["calibration"]["target_level"],
    }


def _rule(rules, *keys):
    """Renvoie une règle imbriquée, ou lève une `ConfigError` qui la nomme."""
    value = rules
    for key in keys:
        if not isinstance(value, dict) or key not in value:
            raise ConfigError(f"règles : clé `{'.'.join(keys)}` absente")
        value = value[key]
    return value


def _sources_entity(inputs):
    entity = [
        {
            "name": name,
            "status": result.status,
            "lines_read": result.read,
            "lines_rejected": result.rejected,
            "observed_at": None,
        }
        for name, result in inputs.found.items()
    ]
    api = inputs.api
    entity.append(
        {
            "name": "api42",
            "status": api.status,
            "lines_read": api.read,
            "lines_rejected": api.rejected,
            "observed_at": api.observed_at,
        }
    )
    return entity


def _anomalies(inputs, label_anomalies, names_anomalies):
    """Rassemble sans doublon les anomalies des sources, des règles et des libellés."""
    found, api, rules = inputs.found, inputs.api, inputs.rules
    cards, notions = found["cards"].records, found["notions"].records
    relations = found["relations"].records
    projects, history = _project_inputs(found)
    facts = _facts(found)
    groups = [
        *(result.anomalies for result in found.values()),
        api.anomalies,
        inputs.trajectory_anomalies,
        ranks.rank_anomalies(cards, notions, facts, rules),
        network.network_anomalies(relations, notions, cards, rules),
        titles.title_anomalies(facts, rules),
        xp_rules.project_anomalies(
            projects,
            history,
            inputs.catalogue.projects,
            _validated(api),
            rules,
            inputs.day,
        ),
        titles.achievement_anomalies(api.achievements, api.complete),
        label_anomalies,
        names_anomalies,
    ]
    return tuple(dict.fromkeys(anomaly for group in groups for anomaly in group))


def _level42(inputs):
    """Entité `level42` : niveau de l'API, XP et XP cible de la table, projets validés."""
    api, table = inputs.api, inputs.table
    target = inputs.rules["calibration"]["target_level"]
    return xp_rules.level42_entity(
        api.level,
        xp_table.xp_for_level(table, api.level.value),
        xp_table.xp_for_level(table, target),
        _validated(api),
        inputs.catalogue.projects,
    )


def _unreadable_system(level42):
    """Entité `system` sans `projets.csv` lisible : seule l'origine 42 reste mesurée."""
    missing = unmeasurable(PROJECTS_UNREADABLE, PROJECTS_CODE)
    own, *others = xp_rules.ORIGINS
    origins = [
        {"origin": own, "xp": level42["xp"]},
        *({"origin": name, "xp": missing} for name in others),
    ]
    return {"xp": missing, "origins": origins, "level": missing, "calibration": missing}


def _system(inputs, level42):
    """Renvoie (entité `system`, projets perso et pro) : XP, niveau calibré, origines."""
    rules, found = inputs.rules, inputs.found
    if found["projects"].status == "unavailable":
        return _unreadable_system(level42), ()
    projects, history = _project_inputs(found)
    entries = xp_rules.project_entries(
        projects,
        history,
        inputs.catalogue.projects,
        _validated(inputs.api),
        rules,
        inputs.day,
    )
    absent = found["projects"].status == "absent"
    system = xp_rules.system_xp(level42["xp"], None if absent else entries)
    levels = inputs.table.table.levels if inputs.table.table else None
    calibrated = calibration.calibrate(
        system["xp"],
        level42["xp"],
        None if absent else entries,
        rules["calibration"].get("anchors"),
        levels,
        rules,
        inputs.day,
    )
    entity = {**system, "level": calibrated["level"], "calibration": calibrated["calibration"]}
    return entity, entries


def build_state(inputs):
    """Assemble les 14 entités de l'état, avant sérialisation.

    Returns:
        Couple (état, lignes de trajectoire nouvelles à enregistrer après l'écriture).
    """
    found, api, rules = inputs.found, inputs.api, inputs.rules
    cards, notions = found["cards"].records, found["notions"].records
    kept, _ = network.control_relations(found["relations"].records, notions, cards)
    level42 = _level42(inputs)
    system, entries = _system(inputs, level42)
    card_entities = [_card_entity(card, inputs, notions, cards) for card in cards]
    card_ranks = {card["name"]: entity["rank"] for card, entity in zip(cards, card_entities)}
    trajectory = calibration.extend_trajectory(
        inputs.trajectory,
        inputs.day,
        level42["level"],
        system["level"],
    )
    achievements = _achievements_entity(api)
    labels, label_anomalies = notion_labels.resolve_labels(notions, cards)
    notions_entity = _notions_entity(
        notions,
        cards,
        rules,
        labels,
        _notions_readable(found),
    )
    names_state, names_anomalies = names.names_entity(
        inputs.names,
        notions_entity,
        card_entities,
    )
    state = {
        "meta": {
            "schema_version": 1,
            "generated_at": inputs.now.strftime("%Y-%m-%dT%H:%M:%SZ"),
            "rules_fingerprint": inputs.fingerprint,
        },
        "sources": _sources_entity(inputs),
        "level42": level42,
        "system": system,
        "trajectory": trajectory,
        "cards": card_entities,
        "notions": notions_entity,
        "relations": _relations_entity(kept),
        "projects": entries,
        "titles": _titles_entity(inputs, level42["level"], card_ranks),
        "anomalies": _anomalies(inputs, label_anomalies, names_anomalies),
        "rules": _rules_entity(rules),
        "achievements": achievements,
        "names": names_state,
    }
    return _plain(state), trajectory[len(inputs.trajectory):]
