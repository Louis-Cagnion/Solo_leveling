'use strict';

/* Textes en français de la page, à clés plates, lus par i18n.js. */
window.STRINGS_FR = {
  'reason.api_unavailable': 'Données de l’API 42 indisponibles.',
  'reason.xp_interpolated':
    'Valeur interpolée linéairement entre deux niveaux de la table d’XP.',
  'reason.third_party_table':
    'Estimation d’après des données tierces sur 42 (table d’XP ou catalogue des projets).',
  'reason.ia_rate': 'Moyenne des taux d’IA des lignes notées de l’historique.',
  'reason.below_threshold': 'Seuil minimal non atteint.',
  'reason.certification_list_unreadable': 'Liste des certifications de la carte illisible.',
  'reason.no_certification_notion': 'Aucune notion ne cite le code de cette certification.',
  'reason.full_list_unavailable': 'Liste complète des achievements indisponible.',
  'reason.no_personal_project': 'Aucun projet perso ou pro enregistré.',
  'reason.card_unmeasurable':
    'Données de la carte ou des notions inutilisables : mesure impossible.',
  'reason.cursus_absent': 'Cursus 42 absent du profil.',
  'reason.level_invalid': 'Niveau 42 absent ou invalide.',
  'reason.xp_table_unavailable': 'Table d’XP indisponible.',
  'reason.level_out_of_table': 'Niveau hors de la table d’XP.',
  'reason.xp_out_of_table': 'XP hors de la table d’XP.',
  'reason.xp_invalid': 'XP non calculable : donnée source illisible ou invalide.',
  'reason.tier_fallback': 'Palier estimé d’après les notions, faute de fait de niveau.',
  'reason.half_tier_rule': 'Estimation d’après la moitié des notions d’un palier.',
  'reason.empty_tier': 'Ce palier de la carte ne contient aucune notion.',
  'reason.level_fact_missing': 'Aucun fait de niveau enregistré dans les événements.',
  'reason.card_rank_missing': 'Rang d’au moins une carte inutilisable.',
  'reason.no_cards': 'Aucune carte reçue : le titre ne peut pas être jugé.',
  'reason.no_achievements': 'Aucun achievement à afficher.',
  'reason.ia_history_missing':
    'Historique d’IA absent, illisible ou sans ligne pour ce projet.',
  'reason.ia_no_rated_line': 'Aucune ligne notée dans l’historique d’IA pour ce projet.',
  'reason.ambiguous_project_key':
    'Nom de projet ambigu : plusieurs écritures dans l’historique d’IA.',
  'reason.duplicates_42_project': 'Projet perso qui reprend un projet 42 validé : non compté.',
  'reason.equivalent_unknown':
    'Équivalent 42 introuvable ou catalogue des projets indisponible.',
  'reason.base_xp_invalid': 'XP de base invalide dans le catalogue des projets 42.',
  'reason.suspect_date': 'Date de projet absente, illisible ou hors de la plage admise.',
  'reason.xp_below_anchor':
    'XP Système inférieure à celle du point d’ancrage : aucun niveau n’est inventé.',
  'reason.anchor_at_target': 'Le point d’ancrage atteint déjà la cible.',
  'reason.calibration_provisional':
    'Calibration provisoire : pas encore assez de projets livrés ou de recul.',
  'reason.pace_invalid': 'Rythme de calibration incalculable : point d’ancrage inchangé.',
  'reason.no_anchor': 'Aucun point d’ancrage utilisable.',
};

if (typeof module !== 'undefined') {
  module.exports = window.STRINGS_FR;
}
