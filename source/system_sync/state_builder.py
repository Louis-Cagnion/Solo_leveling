"""Construction de l'état de `sync` : les 14 entités, depuis les sources déjà lues.

Aucune lecture ni écriture ici. Une source `unavailable` (`notions.md`, `etats.csv`,
`projets.csv`) rend `unmeasurable` ce qui en dépend, jamais 0 ni `none`. Les états des
notions viennent d'`etats.csv` ; `notions.md` ne fournit que l'objectif, la pratique et
les libellés.
"""

from dataclasses import dataclass
from datetime import datetime

from system_sync import names, notion_labels
from system_sync.config import ConfigError
from system_sync.model import Anomaly, StatedValue, observed, unmeasurable
from system_sync.rules import calibration, coverage, network, ranks, titles
from system_sync.rules import xp as xp_rules
from system_sync.sources import xp_table

NOTIONS_UNREADABLE = "notions.md illisible : état des notions inconnu"
STATES_UNREADABLE = "etats.csv illisible : état des notions inconnu"
NOT_IN_STATES = "notion absente d'etats.csv : état inconnu"
NOTIONS_CODE = "card_unmeasurable"
STATES_SOURCE = "states"
# Transfert exigé par `etats.csv` selon la portée d'une attestation active.
ACTIVE_ATTESTATIONS = frozenset({"posée", "maintenue"})
REQUIRED_BY_SCOPE = {"aucun": "sans objet", "proche seul": "proche"}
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
        """Jour local de la synchronisation (`now` est en UTC)."""
        return self.now.astimezone().date()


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
    """Faits des événements, ou `None` si la source n'a pas été lue."""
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


def _held(found):
    """Enregistrements d'`etats.csv` par identifiant ; vide si la source est illisible."""
    return {record["id"]: record for record in found["states"].records}


def _unreadable(found):
    """Raison pour laquelle les états ne se mesurent pas, ou `None` si tout est lisible."""
    if found["notions"].status == "unavailable":
        return NOTIONS_UNREADABLE
    if found["states"].status == "unavailable":
        return STATES_UNREADABLE
    return None


def _notion_state(note_id, listed, held, rules, unreadable):
    """Valeur statuée de l'état d'une notion, prise dans `etats.csv`.

    Une notion de `notions.md` (`listed`) absente d'`etats.csv` n'est pas mesurée ; une
    notion que seules les cartes citent est au plus bas état.
    """
    if unreadable:
        return unmeasurable(unreadable, NOTIONS_CODE)
    if note_id in held:
        return observed(held[note_id]["state"], (STATES_SOURCE,))
    if listed:
        return unmeasurable(NOT_IN_STATES, NOTIONS_CODE)
    return observed(rules["states"]["order"][0], (STATES_SOURCE,))


def _notion_entry(note_id, note, placement, labels, state, record):
    """Monte une notion : `note` vient de `notions.md`, `record` d'`etats.csv` (ou `None`)."""
    card, tier = placement.get(note_id, (None, None))
    proofs = (record or {}).get("proofs", {})
    return {
        "label": labels[note_id],
        "section": note.get("section"),
        "state": state,
        "goal": note.get("objective") or None,
        "card": card,
        "tier": tier,
        "last_practice": note.get("last_practice"),
        "measured": (record or {}).get("measured", False),
        "proofs": [{"kind": kind, **proof} for kind, proof in proofs.items()],
    }


def _notions_entity(found, cards, rules, labels):
    """Notions de `notions.md`, puis celles que seules les cartes citent."""
    placement = _placement(cards)
    known = {note["id"]: note for note in found["notions"].records}
    held, unreadable = _held(found), _unreadable(found)
    ids = [*known, *(note_id for note_id in placement if note_id not in known)]
    return {
        note_id: _notion_entry(
            note_id,
            known.get(note_id, {}),
            placement,
            labels,
            _notion_state(note_id, note_id in known, held, rules, unreadable),
            held.get(note_id),
        )
        for note_id in ids
    }


def _bench_reports(domain, records):
    """Regroupe par banc (niveau, date) les exercices d'un domaine, le plus récent d'abord."""
    benches = {}
    for record in records:
        if record["domain"] == domain:
            key = (record["date"], record["level"])
            benches.setdefault(key, []).append({
                "name": record["name"],
                "name_en": record["name_en"],
                "attempts": int(record["attempts"]),
                "reason": record["reason"] or None,
                "reason_en": record["reason_en"] or None,
                "minutes": int(record["minutes"]),
            })
    return [
        {"date": day, "level": level, "exercises": exercises}
        for (day, level), exercises in sorted(benches.items(), reverse=True)
    ]


def _card_entity(card, inputs, states, cards):
    """Construit une carte d'après les états d'`etats.csv` ; `states` en est la liste.

    Le rang suivant n'est lu que si le rang est mesuré. Sans `notions.md` ni `etats.csv`
    lisible, le rang et l'accès aux certifications ne sont pas mesurés.
    """
    rules, facts = inputs.rules, _facts(inputs.found)
    rank = ranks.rank_card(card, states, facts, rules)
    certifications = ranks.card_certifications(card, cards, states, facts, rules)
    unreadable = _unreadable(inputs.found)
    if unreadable:
        rank = unmeasured = unmeasurable(unreadable, NOTIONS_CODE)
        certifications = [{**item, "accessible": unmeasured} for item in certifications]
    following = None
    if rank.status != "unmeasurable":
        following = ranks.next_rank(card, states, facts, rules)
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
        "coverage": coverage.card_coverage(card, states),
        "evaluated": coverage.card_evaluated(card, states, facts),
        "bench_reports": _bench_reports(card["name"], inputs.found["benches"].records),
    }


def _relations_entity(kept):
    """Relations gardées, aux clés du schéma."""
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
    """Titres configurés, avec leur obtention et leur progression."""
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
    """Règles que la page affiche : ordre des états, seuils et cible."""
    states = rules["states"]
    excluded = states.get("excluded", [])
    order = [name for name in states["order"][1:] if name not in excluded]
    return {
        "proof_order": order,
        "excluded_states": list(excluded),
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
    """Statut et volumes de chaque source, API 42 en dernier."""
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


def _stale_anomalies(found):
    """Une anomalie `stale_states` par identifiant ou état qui diffère entre les deux fichiers.

    Rien n'est contrôlé si `notions.md` ou `etats.csv` est illisible : l'état reste inconnu.
    """
    if _unreadable(found):
        return []
    held, listed = _held(found), found["notions"].records
    known = {note["id"] for note in listed}
    differing = [
        Anomaly(
            "etats.csv",
            held[note["id"]]["line"],
            "stale_states",
            f"notion {note['id']!r} : état {held[note['id']]['state']!r} dans etats.csv, "
            f"{note['state']!r} dans notions.md",
        )
        for note in listed
        if note["id"] in held
        if held[note["id"]]["state"] != note["state"]
    ]
    missing = [
        Anomaly("notions.md", note["line"], "stale_states", NOT_IN_STATES)
        for note in listed
        if note["id"] not in held
    ]
    extra = [
        Anomaly(
            "etats.csv",
            record["line"],
            "stale_states",
            f"notion {record['id']!r} absente de notions.md",
        )
        for record in held.values()
        if record["id"] not in known
    ]
    return [*differing, *missing, *extra]


def _attestation_anomalies(found):
    """Une anomalie `attestation_mismatch` par attestation active que `etats.csv` contredit.

    Seule la dernière ligne d'une notion compte ; `contestée` et `retirée` sont inactives.
    Sans `attestations.csv` lisible, rien n'est contrôlé et rien n'est une anomalie.
    """
    attestations, held = found["attestations"], _held(found)
    if attestations.status != "ok":
        return []
    last = {record["notion"]: record for record in attestations.records}
    unheld = [
        Anomaly(
            "attestations.csv",
            record["line"],
            "attestation_mismatch",
            f"notion {note_id!r} absente d'etats.csv",
        )
        for note_id, record in last.items()
        if record["status"] in ACTIVE_ATTESTATIONS
        if held and note_id not in held
    ]
    return unheld + [
        Anomaly(
            "attestations.csv",
            record["line"],
            "attestation_mismatch",
            f"notion {note_id!r} : portée {record['scope']!r}, "
            f"transfert_requis {held[note_id]['transfer_required']!r} dans etats.csv",
        )
        for note_id, record in last.items()
        if record["status"] in ACTIVE_ATTESTATIONS
        if note_id in held
        if held[note_id]["transfer_required"] != REQUIRED_BY_SCOPE[record["scope"]]
    ]


def _with_states(notions, held):
    """Notions de `notions.md` portant l'état d'`etats.csv` ; sans ligne, sans état."""
    return [
        {
            **{key: value for key, value in note.items() if key != "state"},
            **({"state": held[note["id"]]["state"]} if note["id"] in held else {}),
        }
        for note in notions
    ]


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
        _stale_anomalies(found),
        _attestation_anomalies(found),
        ranks.rank_anomalies(cards, notions, facts, rules),
        # Sans notions lisibles, chaque extrémité de relation paraîtrait inconnue.
        ()
        if found["notions"].status == "unavailable"
        else network.network_anomalies(
            relations,
            _with_states(notions, _held(found)),
            cards,
            rules,
        ),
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
    states = found["states"].records
    card_entities = [_card_entity(card, inputs, states, cards) for card in cards]
    card_ranks = {card["name"]: entity["rank"] for card, entity in zip(cards, card_entities)}
    trajectory = calibration.extend_trajectory(
        inputs.trajectory,
        inputs.day,
        level42["level"],
        system["level"],
    )
    achievements = _achievements_entity(api)
    labels, label_anomalies = notion_labels.resolve_labels(notions, cards)
    notions_entity = _notions_entity(found, cards, rules, labels)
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
