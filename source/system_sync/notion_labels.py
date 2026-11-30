"""Choisit le libellé français des notions à partir des cartes et du suivi."""

import logging

from system_sync.model import Anomaly

LOGGER = logging.getLogger(__name__)


def _clean(text):
    """Retire les espaces de bord et déséchappe les barres verticales."""
    return text.replace(r"\|", "|").strip() if isinstance(text, str) else ""


def _card_labels(cards):
    """Indexe les cellules par notion en gardant la première carte qui la cite."""
    labels = {}
    for card in cards:
        file = f"cartes/{card.get('id', '?')}.md"
        cells = card.get("labels")
        if not isinstance(cells, dict):
            cells = {}
        for tier_ids in card.get("tiers", {}).values():
            for note_id in tier_ids:
                if note_id in labels:
                    continue
                cell = cells.get(note_id)
                if isinstance(cell, (tuple, list)) and len(cell) == 2:
                    line, text = cell
                else:
                    line, text = 1, ""
                labels[note_id] = (file, line, _clean(text))
    return labels


def resolve_labels(notions, cards):
    """Renvoie les libellés dans l'ordre du suivi, puis des cartes, et leurs anomalies.

    Prend le texte de la première carte qui cite la notion, puis son titre de suivi
    si la cellule est vide. En dernier recours, garde l'identifiant et signale le
    libellé manquant. Si l'identifiant est aussi vide, utilise « Notion sans identifiant ».
    Une ligne absente des entrées construites à la main vaut 1.
    """
    followed = {note["id"]: note for note in notions if isinstance(note.get("id"), str)}
    card_labels = _card_labels(cards)
    labels = {}
    anomalies = []
    from_cards = from_notions = 0
    for note_id in dict.fromkeys((*followed, *card_labels)):
        note = followed.get(note_id, {})
        file, line, card_text = card_labels.get(
            note_id,
            ("notions.md", note.get("line"), ""),
        )
        if card_text:
            labels[note_id] = card_text
            from_cards += 1
            continue
        title = _clean(note.get("title"))
        if title:
            labels[note_id] = title
            from_notions += 1
            continue
        labels[note_id] = note_id or "Notion sans identifiant"
        subject = f"notion {note_id}" if note_id else "notion"
        anomalies.append(
            Anomaly(
                file,
                line if type(line) is int and line > 0 else 1,
                "missing_label",
                f"{subject} sans libellé français",
            ),
        )
    LOGGER.info(
        "Libellés français : %d des cartes, %d de notions.md, %d replis sur l'identifiant",
        from_cards,
        from_notions,
        len(anomalies),
    )
    return labels, tuple(anomalies)
