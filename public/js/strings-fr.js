'use strict';

/* Textes en français de la page, à clés plates, lus par i18n.js. */
const STRINGS_FR = {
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
  'status.observed': 'observé',
  'status.estimated': 'estimé',
  'status.insufficient': 'insuffisant',
  'status.unmeasurable': 'non mesurable',
  'state.discovered': 'découverte',
  'state.in_progress': 'en cours',
  'state.understood': 'comprise',
  'state.applied': 'appliquée',
  'state.retained': 'retenue',
  'state.transferred': 'transférée',
  'state.transcended': 'transcendée',
  'state.declared': 'déclarée',
  'state.unmet': 'non rencontrée',
  'tier.beginner': 'débutant',
  'tier.intermediate': 'intermédiaire',
  'tier.advanced': 'avancé',
  'project.delivered': 'livré',
  'project.abandoned': 'abandonné',
  'source_state.ok': 'lue',
  'source_state.cache': 'lue depuis le cache',
  'source_state.absent': 'absente',
  'source_state.unavailable': 'indisponible',
  'model.no_reason': 'raison non fournie',
  'model.progress.one': '{count} notion / {total}',
  'model.progress.other': '{count} notions / {total}',
  'model.untracked': 'non suivie',
  'model.source_state': 'source « {label} » {state}',
  'model.obtained': 'obtenu',
  'model.not_obtained': 'non obtenu',
  'cert_state.unmeasurable': 'accessibilité non mesurable',
  'cert_state.locked': 'non accessible',
  'cert_state.accessible': 'accessible',
  'cert_state.obtained': 'obtenue',
  'rank_condition.e': 'une notion de la carte commencée',
  'rank_condition.d': 'palier débutant validé',
  'rank_condition.c': 'palier intermédiaire validé',
  'rank_condition.b': 'moitié du palier avancé validée',
  'rank_condition.a': 'palier avancé validé',
  'rank_condition.s': 'palier transcendée validé',
  'rank_condition.nation':
    'certifications de la carte obtenues ; S suffit si la carte n’en a aucune',
  'source.history': 'Historique IA',
  'source.professor': 'Suivi de /professor',
  'source.api42': "API de l'intranet 42",
  'source.xp_table': 'Table d’XP',
  'link.prerequisite.label': 'prérequis',
  'link.prerequisite.outgoing': 'prérequis de',
  'link.prerequisite.incoming': 'a pour prérequis',
  'link.transfer.label': 'transfert',
  'link.transfer.outgoing': 'se transfère vers',
  'link.transfer.incoming': 'reçoit un transfert de',
  'link.complementary.label': 'complémentaire',
  'link.complementary.both': 'complémentaire de',
  'link.instance.label': 'instance de',
  'link.instance.outgoing': 'instance de',
  'link.instance.incoming': 'a pour instance',
  'link.analogous.label': 'analogue',
  'link.analogous.both': 'analogue à',
  'link_status.demonstrated': 'démontrée',
  'link_status.recognized': 'reconnue',
  'link_status.theoretical': 'théorique',
  'dom.escape_key': 'Échap',
  'failure.title': 'Chargement impossible',
  'failure.retry': 'Réessayer',
  'failure.unknown_version': 'inconnue',
  'failure.unsupported_schema':
    'Le fichier de données utilise une version de schéma inconnue ({version}), la '
      + 'page ne peut pas l’afficher.',
  'failure.unreadable':
    'Le fichier de données du site est absent ou illisible, la page ne peut pas s’afficher.',
  'failure.message': '{cause} « Réessayer » recharge la page.',
  'common.no_data': 'Aucune donnée disponible',
  'progress.unmeasurable': 'Avancement non mesurable',
  'progress.unmeasurable_reason': 'Avancement non mesurable : {reason}.',
  'wheel.gap.notions': 'les notions du suivi ne sont pas disponibles',
  'wheel.gap.rules': 'les règles du suivi ne sont pas disponibles',
  'wheel.gap.unreadable_states': 'l’état des notions du suivi n’est pas mesurable',
  'wheel.next_rank.counted': 'Prochain rang : {rank}, avancement {value} / {total}',
  'wheel.next_rank.rank': 'Prochain rang : {rank}',
  'wheel.next_rank.condition': 'Condition : {condition}',
  'wheel.next_rank.uncounted': 'Avancement non chiffré : {reason}',
  'wheel.next_rank.unknown_total': 'total inconnu',
  'wheel.rank.none': 'aucun rang',
  'wheel.rank.missing': 'rang {status}',
  'wheel.rank.value': 'rang {rank}, {status}',
  'wheel.level_42': 'Niveau 42',
  'wheel.system': 'Système',
  'wheel.open_status': 'Ouvrir le statut',
  'wheel.ladder_step': '{rank} : {condition}.',
  'wheel.heading': 'Roue des domaines',
  'wheel.cards_section_missing': 'la section des cartes manque',
  'wheel.no_card': 'le suivi ne contient aucune carte',
  'wheel.no_domain': 'Aucun domaine disponible : {reason}.',
  'wheel.legend': 'Rangs observés, sauf mention. Bord de chaque domaine : ses quatre paliers.',
  'section.proof.discovered': 'rencontrée en session',
  'section.proof.in_progress': 'travaillée, sans preuve de compréhension pour l’instant',
  'section.proof.understood': 'restituée avec ses propres mots, note d’au moins 4 sur 5',
  'section.proof.applied':
    'utilisée presque sans aide dans une tâche, un exercice ou un projet',
  'section.proof.retained': 'deux rappels différés réussis, dont un à 21 jours ou plus',
  'section.proof.transferred': 'exercice réussi hors du contexte d’apprentissage',
  'section.proof.transcended': 'restitution parfaite et rappel réussi à 60 jours ou plus',
  'section.proof.declared':
    'maîtrise affirmée par Louis, sans preuve, à vérifier au premier rappel',
  'section.proof.unmet': 'jamais rencontrée en session',
  'section.objective_tip':
    'Place de la notion dans le suivi.\n'
      + '« socle » : notion générale, révisée selon le calendrier complet.\n'
      + '« projet (nom) » : sert ce projet, révisée avant ses évaluations.\n'
      + '« hors objectif » : détail expliqué une fois, sans rappel.\n'
      + '« déclarée » : maîtrise affirmée, pas encore vérifiée.\n'
      + '« non suivie » : la notion n’est pas encore entrée dans le suivi.',
  'section.practice_tip': 'Date de la dernière session où la notion a été travaillée.',
  'section.state_proof': '« {state} » : {proof}.',
  'section.state_legend': 'États des notions',
  'section.notion_tip':
    '{label}.\nÉtat : {state}.',
  'section.detail': 'Détail',
  'section.empty_tier': 'Aucune notion dans ce palier.',
  'section.notions_unavailable': 'Notions non disponibles.',
  'section.condition_tip': 'Condition : {condition}.',
  'section.rank': 'Rang {rank}',
  'section.no_rank': 'Aucun rang',
  'section.no_tier': 'Aucun palier disponible pour ce domaine.',
  'section.back_to_wheel': 'Retour à la roue',
  'section.never': 'jamais',
  'section.column.notion': 'Notion',
  'section.column.state': 'État',
  'section.column.objective': 'Objectif',
  'section.column.last_practice': 'Dernière pratique',
  'section.back_to': 'Retour à {name}',
  'section.tier_heading': '{name}, palier {tier}',
  'section.tier_notions': 'Notions du palier',
  'certs.tip.unmeasurable':
    'Les notions de cette certification ne sont pas dans les données : le Système ne '
      + 'peut pas dire si elle est accessible.',
  'certs.tip.locked':
    'Les compétences connues ne couvrent pas encore la certification : chacune de ses '
      + 'notions doit atteindre l’état exigé.',
  'certs.tip.accessible':
    'Les compétences connues couvrent la certification.\n'
      + 'Avant de la passer : un examen blanc réussi au seuil officiel (méthode de '
      + '/professor).',
  'certs.tip.obtained':
    'Certification obtenue.\n'
      + 'Rouge : le domaine n’a pas encore les conditions du rang S, certification exclue.',
  'certs.tip.crowned':
    'Certification obtenue.\n'
      + 'Violet : le domaine a les conditions du rang Nation.',
  'certs.note.obtained': 'domaine sous le rang S',
  'certs.note.crowned': 'conditions du rang Nation remplies',
  'certs.obtained_tip':
    'De la plus récente à la plus ancienne.\n'
      + 'Rouge : obtenue, le domaine n’a pas encore les conditions du rang S.\n'
      + 'Violet : obtenue, le domaine a les conditions du rang Nation.',
  'certs.domain_scope_note':
    'Les notions propres à cette certification ne sont pas dans les données : '
      + 'avancement du domaine à la place, sans le détail de ses notions.',
  'certs.open_domain': 'Ouvrir le domaine {name}',
  'certs.see_in_titles': 'Voir parmi les titres',
  'certs.obtained_on': '{state} le {date}',
  'certs.obtained_undated': '{state} date inconnue',
  'certs.access_unmeasurable': 'Accessibilité non mesurable : {reason}.',
  'certs.lit.one': '{lit} / {count} notions au moins « {threshold} »',
  'certs.lit.other': '{lit} / {count} notions au moins « {threshold} »',
  'certs.lit_domain.one': '{lit} / {count} notions au moins « {threshold} » dans le domaine',
  'certs.lit_domain.other': '{lit} / {count} notions au moins « {threshold} » dans le domaine',
  'certs.untracked_domain': 'aucune notion du domaine n’est suivie',
  'certs.conditions': 'Conditions de passage : {conditions}',
  'certs.covered_notions': 'Notions abordées : {titles}.',
  'certs.prerequisites': 'Prérequis',
  'certs.no_column': 'la carte n’a pas de colonne « Certifications »',
  'certs.list_unmeasurable': 'Certifications non mesurables : {reason}.',
  'certs.none': 'Aucune certification reconnue.',
  'certs.section_title.one': 'Certification',
  'certs.section_title.other': 'Certifications',
  'certs.none_on_cards': 'Aucune certification reconnue par les cartes.',
  'certs.cards_missing': 'Certifications non disponibles : la section des cartes manque.',
  'certs.titles': 'Titres',
  'certs.group.obtained': 'Obtenues',
  'certs.group.ranked': 'De la plus proche à la plus lointaine',
  'certs.group.ranked_tip':
    'Classement automatique sur l’avancement chiffré : part des notions au moins « '
      + '{threshold} » de la certification, sinon de son domaine.',
  'certs.group.unmeasurable': 'Non mesurables',
  'certs.group.unranked_reason': 'Rien ne permet de les classer : {reason}.',
  'certs.group.unranked_untracked':
    'Aucune notion du domaine n’est suivie : rien ne permet de les classer.',
  'certs.other_domains': 'Autres domaines',
  'certs.previous': 'Certification précédente : {name}',
  'certs.next': 'Certification suivante : {name}',
  'certs.nav_label': 'Certifications',
  'certs.close': 'Fermer',
  'effects.limit_broken': 'limite de {limit} dépassée',
};

/* Sans window sous Node, où les scripts de la page replient sur ce fichier. */
if (typeof window !== 'undefined') window.STRINGS_FR = STRINGS_FR;

if (typeof module !== 'undefined') {
  module.exports = STRINGS_FR;
}
