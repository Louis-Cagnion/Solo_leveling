"""Lecture de `etats.csv` et d'`attestations.csv` du suivi de `/professor` (S2).

Lecture seule, sans réseau. `etats.csv` n'a pas de colonne `date` : il a son propre moteur
de lecture, qui s'appuie sur les outils de `professor_csv.py`. `attestations.csv`, facultatif,
passe par le moteur commun. Aucune fonction publique ne lève.
"""

from dataclasses import replace
from datetime import date
from pathlib import Path

from system_sync.model import Anomaly
from system_sync.sources.professor import guarded, read_csv
from system_sync.sources.professor_csv import (
    Check,
    CsvSpec,
    SourceError,
    csv_rows,
    header_problem,
    parse_date,
    tally,
)
from system_sync.sources.professor_markdown import NOTION_STATES

# États admis dans `etats.csv` : « non rencontrée » n'y figure jamais.
HELD_STATES = NOTION_STATES - {"non rencontrée"}
PROOF_NAMES = ("comprise", "appliquee", "retenue", "transfert", "transcendee")
PROOF_SOURCES = frozenset(
    {"mesure", "usage", "transfert", "reprise", "diagnostic", "projet", "attestation"}
)
MEASURED = {"oui": True, "non": False}
ATTESTATION_SCOPES = frozenset({"proche seul", "aucun"})
ATTESTATION_MOTIVES = frozenset({"impossible", "improbable"})
ATTESTATION_STATUSES = frozenset({"posée", "contestée", "maintenue", "retirée"})

STATES_SPEC = CsvSpec(
    name="states",
    columns={
        "id": "id",
        "etat": "state",
        "mesuree": "measured",
        **{
            f"{proof}_{part}": f"{proof}_{part}"
            for proof in PROOF_NAMES
            for part in ("source", "date")
        },
        "transfert_requis": "transfer_required",
        "bloque_par": "blocked_by",
    },
)
ATTESTATIONS_SPEC = CsvSpec(
    name="attestations",
    columns={
        "date": "date",
        "session": "session",
        "notion": "notion",
        "portee": "scope",
        "motif": "motive",
        "statut": "status",
        "auteur": "author",
        "raison": "reason",
        "envisages": "considered",
        "source": "source",
    },
    checks=(
        Check("scope", "portee", ATTESTATION_SCOPES, "unknown_scope"),
        Check("motive", "motif", ATTESTATION_MOTIVES, "unknown_motive"),
        Check("status", "statut", ATTESTATION_STATUSES, "unknown_status"),
    ),
    optional=True,
)


class RowRejected(Exception):
    """Ligne d'`etats.csv` rejetée ; le message est le détail de l'anomalie.

    Args:
        kind: nature de l'anomalie, texte court.
        detail: précision, texte.
    """

    def __init__(self, kind, detail):
        super().__init__(detail)
        self.kind = kind


def read_proof(fields, name):
    """Lit la preuve `name` d'une ligne d'`etats.csv`.

    Args:
        fields: dict clé d'enregistrement vers cellule de la ligne.
        name: élément de `PROOF_NAMES`.

    Returns:
        Couple (`{source, date}` ou `None` si les deux cellules sont vides, note
        `suspect_date` ou `None`).

    Raises:
        RowRejected: source hors vocabulaire ou date illisible (`jj/mm/aaaa` attendu).
    """
    source, raw = fields[f"{name}_source"], fields[f"{name}_date"]
    if not source and not raw:
        return None, None
    if source not in PROOF_SOURCES:
        allowed = ", ".join(sorted(PROOF_SOURCES))
        detail = f"{name}_source {source!r} inconnue, attendu parmi {allowed}"
        raise RowRejected("unknown_source", detail)
    iso, verdict = parse_date(raw, allow_month=False, latest=date.max)
    if verdict == "invalid":
        raise RowRejected("invalid_date", f"{name}_date {raw!r} illisible, jj/mm/aaaa attendu")
    note = None
    if verdict == "suspect":
        note = ("suspect_date", f"{name}_date {raw!r} hors de la plage permise")
    return {"source": source, "date": iso}, note


def build_record(fields, seen):
    """Construit l'enregistrement d'une ligne d'`etats.csv` de 15 cellules.

    Args:
        fields: dict clé d'enregistrement vers cellule de la ligne.
        seen: ensemble des identifiants déjà gardés.

    Returns:
        Couple (enregistrement, liste de couples (nature, détail)) ; `proofs` ne porte que
        les preuves détenues.

    Raises:
        RowRejected: identifiant vide ou en double, état, `mesuree`, source ou date fautifs.
    """
    note_id, state, measured = fields["id"], fields["state"], fields["measured"]
    if not note_id:
        raise RowRejected("missing_id", "identifiant vide")
    if state not in HELD_STATES:
        raise RowRejected("unknown_state", f"état {state!r} inconnu")
    if measured not in MEASURED:
        raise RowRejected("unknown_measured", f"mesuree {measured!r} inconnue, oui ou non")
    if note_id in seen:
        raise RowRejected("duplicate_id", f"identifiant {note_id!r} en double")
    proofs, notes = {}, []
    for name in PROOF_NAMES:
        proof, note = read_proof(fields, name)
        if proof:
            proofs[name] = proof
        if note:
            notes.append(note)
    record = {
        "id": note_id,
        "state": state,
        "measured": MEASURED[measured],
        "proofs": proofs,
        "transfer_required": fields["transfer_required"],
        "blocked_by": fields["blocked_by"],
    }
    return record, notes


def states_record(keys, row, seen, line):
    """Construit l'enregistrement d'une ligne d'`etats.csv` ou la rejette.

    Args:
        keys: clés d'enregistrement, dans l'ordre des colonnes du fichier.
        row: liste de cellules de la ligne.
        seen: ensemble des identifiants déjà gardés, complété ici.
        line: numéro de la ligne physique, entier à partir de 1.

    Returns:
        Couple (enregistrement avec sa `line` ou `None` si rejetée, liste de couples
        (nature, détail)).
    """
    if len(row) != len(keys):
        return None, [("field_count", f"{len(row)} champs reçus, {len(keys)} attendus")]
    try:
        record, notes = build_record(dict(zip(keys, row)), seen)
    except RowRejected as error:
        return None, [(error.kind, str(error))]
    seen.add(record["id"])
    return {**record, "line": line}, notes


def parse_states(path, text):
    """Lit `etats.csv` : en-tête exact de 15 colonnes, puis une ligne par notion.

    Args:
        path: `Path` du fichier.
        text: contenu du fichier.

    Returns:
        Dict des champs de `SourceResult`.

    Raises:
        SourceError: CSV illisible, sans ligne, ou dont l'en-tête n'est pas celui attendu.
    """
    rows = csv_rows(path, text)
    if not rows:
        raise SourceError("header", f"{path} : aucune ligne, en-tête absent")
    (head_line, header), data = rows[0], rows[1:]
    problem = header_problem(STATES_SPEC, header)
    if problem:
        raise SourceError("header", f"{path}:{head_line} : en-tête illisible, {problem}")
    keys = [STATES_SPEC.columns[name] for name in header]
    seen = set()
    return tally(
        path.name,
        [(line, *states_record(keys, row, seen, line)) for line, row in data],
    )


def flag_unavailable(result):
    """Ajoute à un résultat indisponible l'anomalie qui nomme son fichier.

    Args:
        result: `SourceResult` de `etats.csv` ou d'`attestations.csv`.

    Returns:
        Le résultat tel quel s'il est lisible ou absent ; sinon une copie à `records` vide
        et à anomalie `unavailable_source` (la cause, sans le dossier).
    """
    if result.status != "unavailable":
        return result
    detail = result.error.replace(str(result.path), result.path.name)
    anomaly = Anomaly(result.path.name, 1, "unavailable_source", detail)
    return replace(result, records=[], anomalies=(anomaly,))


def read_states(path):
    """Lit `etats.csv` (15 colonnes), absent ou illisible : source indisponible.

    Args:
        path: chemin de `etats.csv`.

    Returns:
        Le `SourceResult` `states` ; chaque enregistrement porte `id`, `state`, `measured`,
        `proofs` (dict des seules preuves détenues), `transfer_required` et `blocked_by`.
    """
    return flag_unavailable(guarded("states", Path(path), parse_states))


def read_attestations(path):
    """Lit `attestations.csv` (10 colonnes), facultatif.

    Args:
        path: chemin d'`attestations.csv`.

    Returns:
        Le `SourceResult` `attestations`, de statut `absent` si le fichier manque ; les
        enregistrements suivent l'ordre du fichier, la dernière ligne d'une notion faisant foi.
    """
    return flag_unavailable(read_csv(ATTESTATIONS_SPEC, Path(path)))

