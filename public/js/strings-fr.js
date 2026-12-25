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
  'reason.full_list_unavailable': 'Liste complète des succès indisponible.',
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
  'reason.no_achievements': 'Aucun succès à afficher.',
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
  'reason.events_unreadable': 'Événements illisibles : obtention inconnue.',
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
  'proof.source.mesure': 'Mesure',
  'proof.source.usage': 'Usage',
  'proof.source.transfert': 'Transfert',
  'proof.source.reprise': 'Reprise',
  'proof.source.diagnostic': 'Diagnostic',
  'proof.source.projet': 'Projet',
  'proof.source.attestation': 'Attestation',
  'proof.kind.comprise': 'Comprise',
  'proof.kind.appliquee': 'Appliquée',
  'proof.kind.retenue': 'Retenue',
  'proof.kind.transfert': 'Transfert',
  'proof.kind.transcendee': 'Transcendée',
  'coverage.measured.one': '{count} notion mesurée sur {total}',
  'coverage.measured.other': '{count} notions mesurées sur {total}',
  'coverage.not_assessed': 'Non évalué',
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
  'wheel.next_rank.unlock': 'Pour débloquer le rang {rank} : {condition}',
  'wheel.next_rank.rank': 'Prochain rang : {rank}',
  'wheel.next_rank.action': 'Pour débloquer le rang {rank} : {condition}',
  'wheel.next_rank.first': (
    'Pour obtenir le rang E : commencer à travailler au moins une notion de la carte.'
  ),
  'wheel.next_rank.coverage.one': (
    'Pour afficher {target}, mesurer au moins {count} notion du palier débutant ({coverage}).'
  ),
  'wheel.next_rank.coverage.other': (
    'Pour afficher {target}, mesurer au moins {count} notions du palier débutant ({coverage}).'
  ),
  'wheel.next_rank.coverage_rank': 'le rang {rank}',
  'wheel.next_rank.coverage_any_rank': 'un rang',
  'wheel.next_rank.unavailable': (
    'La condition du prochain rang est indisponible. Vérifier les données du suivi.'
  ),
  'wheel.next_rank.bench': (
    'Rang {rank} : réussir le banc « {level} » (exercices neufs, sans IA)'
  ),
  'wheel.next_rank.bench_ready': 'Banc accessible : les notions sont au niveau requis',
  'wheel.next_rank.bench_waiting': 'Avant le banc : {requirements}',
  'wheel.next_rank.bench_requirement': (
    'notions du palier {tier} au moins « {state} »'
  ),
  'wheel.next_rank.bench_empty': 'palier {tier} vide',
  'wheel.bench_level.C': 'intermédiaire',
  'wheel.bench_level.A': 'avancé',
  'wheel.bench_level.S': 'transcendée',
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
  'section.proof.discovered': 'aucun fait mesuré',
  'section.proof.in_progress': 'au moins un fait mesuré, quelle que soit sa valeur',
  'section.proof.understood':
    'restitution notée au moins 4 sur 5, ou rappel complet à 21 jours ou plus',
  'section.proof.applied':
    'comprise et utilisée en pratique, dans un exercice, une tâche ou un projet',
  'section.proof.retained':
    'appliquée et deux rappels réussis, dont un à 21 jours ou plus',
  'section.proof.transferred':
    'retenue et exercice réussi hors du contexte d’apprentissage',
  'section.proof.transcended':
    'transférée (ou transfert sans objet), restitution parfaite et rappel réussi à '
      + '60 jours ou plus',
  'section.proof.unmet': 'jamais rencontrée en session',
  'section.practice_tip': 'Date de la dernière session où la notion a été travaillée.',
  'section.state_proof': '« {state} » : {proof}.',
  'section.state_legend': 'États des notions',
  'section.notion_tip':
    '{label}.\nÉtat : {state}.',
  'section.detail': 'Détail',
  'section.rank_count': 'Rang {rank} : {value}/{total}',
  'section.bench_summary': 'Banc {rank} validé : {first}/{total} du 1er coup · ≈ {time}',
  'section.bench_date': 'Passé le {date}',
  'section.bench_attempt': 'Essais : {count} · {time} (estimé)',
  'section.seen_on': 'vu le {date}',
  'section.proof_main': 'Preuve',
  'section.proof_others': 'Autres preuves',
  'section.notions_title': 'Notions',
  'section.benches_title': 'Bancs',
  'section.rank_bench_count': 'Banc {rank} : {value}/{total}',
  'section.rank_state': 'au moins « {state} »',
  'section.rank_none': 'Rang {rank} : palier non exigé',
  'section.tier_order': (
    'Notions classées dans l\'ordre d\'apprentissage prévu, des bases vers le plus '
    + 'spécialisé, quel que soit leur état.'
  ),
  'section.pager': 'Pages du palier {tier}',
  'section.page_prev': 'Page précédente',
  'section.page_next': 'Page suivante',
  'section.page_shown': '{shown}/{total}',
  'section.page_shown_label': '{shown} notions affichées sur {total}',
  'section.empty_tier': 'Aucune notion dans ce palier.',
  'section.notions_unavailable': 'Notions non disponibles.',
  'section.rank': 'Rang {rank}',
  'section.no_rank': 'Aucun rang',
  'section.no_tier': 'Aucun palier disponible pour ce domaine.',
  'section.back_to_wheel': 'Retour à la roue',
  'section.never': 'jamais',
  'section.no_proof': 'Aucune preuve',
  'section.proofs_tip':
    'Preuves détenues par la notion, avec leur source et leur date.\n'
      + 'Une preuve détenue au-delà de la première qui manque s’affiche aussi, sans faire '
      + 'monter l’état.\n'
      + 'La plus récente s’affiche d’abord ; sa flèche déplie les plus anciennes.',
  'section.column.notion': 'Notion',
  'section.column.state': 'État',
  'section.column.proofs': 'Preuves',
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
  'certs.info.attests': 'Atteste',
  'certs.info.org': 'Organisme',
  'certs.info.exam': 'Examen',
  'certs.info.price': 'Prix',
  'certs.info.missing': 'Aucune fiche pour cette certification.',
  'certs.no_tier': 'Sans palier',
  'certs.previous': 'Certification précédente : {name}',
  'certs.next': 'Certification suivante : {name}',
  'certs.nav_label': 'Certifications',
  'certs.close': 'Fermer',
  'effects.limit_broken': 'limite de {limit} dépassée',
  'status_view.answer_42_condition': 'niveau 42 au moins égal à {value}',
  'status_view.answer_system_condition': 'rang {rank} sur toutes les cartes',
  'status_view.xp_amount': '{xp} XP',
  'status_view.xp_uncounted': 'non chiffré',
  'status_view.xp_missing': '{label} : {reason}',
  'status_view.projects_summary': 'XP par projet ({count})',
  'status_view.pages_label': 'Pages de l’XP par projet, {title}',
  'status_view.page_previous': 'Précédent',
  'status_view.page_next': 'Suivant',
  'status_view.page_number': 'Page {page}',
  'status_view.page_range': '{first} à {last} sur {total}',
  'status_view.rank_unmeasurable': 'Rang non mesurable',
  'status_view.xp_rule_missing':
    'L’XP du niveau cible manque dans les données : le rang ne se mesure pas.',
  'status_view.xp_rule_slice':
    'Une tranche d’XP par rang, de E à Nation : {xp} XP chacune.',
  'status_view.xp_rule_target': 'Le niveau {level} vaut {xp} XP.',
  'status_view.no_target': 'Niveau cible : aucune donnée disponible.',
  'status_view.limit_exceeded': 'Limite du Système dépassée',
  'status_view.total_xp': 'Total d’XP',
  'status_view.obtention_unknown': 'obtention inconnue',
  'status_view.title_of_scope': '{name} ({scope})',
  'status_view.obtained_on': 'obtenu le {date}',
  'status_view.obtained_undated': 'obtenu, date inconnue',
  'status_view.estimated_state': '{state} (estimé)',
  'status_view.title_obtained': 'Titre obtenu : {title}',
  'status_view.title_at_stake': 'Titre à la clé : {title}',
  'status_view.school_won.one': '{count} obtenu sur {known}.',
  'status_view.school_won.other': '{count} obtenus sur {known}.',
  'status_view.school_apart.one': '{count} non mesurable, hors de ce compte.',
  'status_view.school_apart.other': '{count} non mesurables, hors de ce compte.',
  'status_view.school_unmeasurable': 'Aucun succès mesurable.',
  'status_view.school_optional': 'Facultatifs : ils ne comptent dans aucun rang.',
  'status_view.rest_not_obtained': 'Non obtenus ({count})',
  'status_view.rest_unmeasurable': 'Non mesurables ({count})',
  'status_view.rest_both': 'Non obtenus et non mesurables ({count})',
  'status_view.incomplete': 'Liste incomplète : {reason}.',
  'status_view.school_title': 'Succès de 42',
  'status_view.school_empty': 'Aucun succès de 42 listé.',
  'status_view.school_show': 'Voir les succès',
  'status_view.achievements_title': 'Succès',
  'status_view.achievements_rule':
    'Une tranche par rang sur l’avancement des « I AM THE ANSWER », à parts égales.\n'
      + 'Les succès de 42 ne comptent pas dans ce rang.',
  'status_view.projects_section_missing':
    'Section « projects » absente de l\'état : aucun projet à lister.',
  'status_view.no_delivered_project': 'Aucun projet livré à lister.',
  'status_view.no_project': 'Aucun projet à lister : {reason}.',
  'status_view.no_project_42': 'Aucun projet 42 à lister : {reason}.',
  'status_view.source_unknown': 'état inconnu',
  'status_view.lines.one': '{count} ligne',
  'status_view.lines.other': '{count} lignes',
  'status_view.observed_on': 'observé au {date}',
  'status_view.sources': 'Sources : {list}.',
  'status_view.heading': 'Statut',
  'status_view.system_level': 'Niveau Système',
  'status_view.system_rule':
    'Moyenne des rangs des domaines de la roue, arrondie au rang le plus proche.\n'
      + 'E vaut 1, Nation vaut 7, un domaine sans rang vaut 0.',
  'app.title': 'Système de progression',
  'app.missing_tier': 'Le suivi ne contient pas le palier « {tier} ».',
  'app.missing_card': 'Le suivi ne contient pas le domaine « {card} ».',
  'app.not_found': 'Introuvable',
  'app.back_to_wheel': 'Revenir à la roue',
  'app.demo_notice': 'Données fictives : revenir aux données réelles',
  'sound.muted': 'Son coupé',
  'sound.on': 'Son activé',
  'events.family.levels': 'Niveaux',
  'events.family.ranks': 'Rangs',
  'events.family.tiers': 'Paliers',
  'events.family.notions': 'Notions',
  'events.level_reached': '{gauge} : niveau {level} atteint',
  'events.target_reached': '{gauge} : niveau cible {target} atteint',
  'events.target_exceeded': '{gauge} : niveau cible {target} dépassé',
  'events.gauge_rank': '{gauge} : rang {rank}',
  'events.card_rank': '{card} : rang {rank}',
  'events.first_domain_rank': 'Premier domaine au rang {rank}',
  'events.domains_rank_s': '{count} domaines au rang S ou plus',
  'events.all_domains_rank': 'Tous les domaines au rang {rank} ou plus',
  'events.all_domains_nation': 'Tous les domaines au rang Nation',
  'events.half_domains_nation': 'La moitié des domaines au rang Nation',
  'events.tier_complete': '{card}, palier {tier} : complet',
  'events.tier_color':
    '{card}, palier {tier} : nouvelle couleur, toutes ses notions au moins « {state} »',
  'events.tier_max': '{card}, palier {tier} : niveau maximum, toutes ses notions « {state} »',
  'events.domain_max': '{card} : tous ses paliers au niveau maximum',
  'events.first_card_notion': '{card} : première notion commencée',
  'events.domain_crowned':
    '{card} : domaine couronné, toutes ses notions au moins « {state} »',
  'events.wheel_crowned': 'Roue couronnée : tous les domaines le sont',
  'events.first_notion': 'Première notion « {state} »',
  'events.notions_cap': '{count} notions au moins « {state} »',
  'events.cert_accessible': 'Certification {cert} : accessible',
  'events.cert_obtained': 'Certification {cert} : obtenue',
  'events.cert_crowned': 'Certification {cert} : passée du rouge au violet',
  'events.cert_unnamed': 'certification sans nom',
  'events.domain_certs': '{card} : toutes ses certifications obtenues',
  'events.first_cert': 'Première certification obtenue',
  'events.title_obtained': 'Titre obtenu : {title}',
  'events.title_share.quarter': '{title} : un quart du chemin parcouru',
  'events.title_share.half': '{title} : la moitié du chemin parcouru',
  'events.title_share.three_quarters': '{title} : les trois quarts du chemin parcouru',
  'events.achievement': 'Succès de 42 obtenu : {achievement}',
  'events.achievement_titled': 'Succès de 42 obtenu : {achievement}, titre « {title} »',
  'inbox.title': 'Événements',
  'inbox.new': 'nouveau',
  'inbox.empty':
    'Aucun événement : la boîte se remplit quand une valeur progresse entre deux visites.',
  'inbox.unavailable':
    'Le stockage du navigateur est indisponible : les événements ne peuvent pas être '
      + 'suivis d’une visite à l’autre.',
  'inbox.button_unread.one': 'Événements, {count} nouveau',
  'inbox.button_unread.other': 'Événements, {count} nouveaux',
  'inbox.announce_title': 'Événements débloqués',
  'inbox.total.one': 'Un déblocage depuis votre dernière visite.',
  'inbox.total.other': '{count} déblocages depuis votre dernière visite.',
  'inbox.more.one': 'Et {count} autre dans la boîte « Événements ».',
  'inbox.more.other': 'Et {count} autres dans la boîte « Événements ».',
  'sync.title': 'Synchronisation',
  'sync.state.off': 'désactivée',
  'sync.state.ok': 'active',
  'sync.state.check': 'à vérifier',
  'sync.label': 'Clé de synchronisation',
  'sync.hint':
    'Collez la clé une fois par navigateur : vos événements suivent alors d’un '
      + 'navigateur à l’autre. La clé n’est jamais affichée.',
  'sync.save': 'Enregistrer la clé',
  'sync.remove': 'Retirer la clé',
  'sync.retry': 'Réessayer',
  'sync.malformed':
    'Clé mal formée : 20 à 128 caractères, lettres, chiffres, tiret ou tiret bas.',
  'sync.storage_refused':
    'Le navigateur refuse de garder la clé : la synchronisation reste désactivée.',
  'sync.status.off': 'Aucune clé dans ce navigateur : les événements restent ici.',
  'sync.status.checking': 'Vérification auprès du service de synchronisation…',
  'sync.status.idle': 'Clé enregistrée, pas encore vérifiée.',
  'sync.status.ok': 'Les événements suivent d’un navigateur à l’autre.',
  'sync.status.unauthorized':
    'Le service refuse cette clé. Collez la bonne clé ou retirez-la ; les '
      + 'événements de ce navigateur sont conservés.',
  'sync.status.unreachable':
    'Le service de synchronisation est injoignable. Les événements de ce navigateur '
      + 'sont conservés ; réessayez, ou attendez la prochaine visite.',
  'sync.status.timeout':
    'Le service de synchronisation n’a pas répondu en 3 secondes. Les événements de '
      + 'ce navigateur sont conservés ; réessayez, ou attendez la prochaine visite.',
  'sync.status.invalid':
    'La réponse du service de synchronisation est illisible. Les événements de ce '
      + 'navigateur sont conservés ; réessayez plus tard.',
  'sync.status.too_large':
    'La mémoire est trop volumineuse pour le service de synchronisation. Les '
      + 'événements restent dans ce navigateur.',
  'network.layout.clusters.label': 'Amas',
  'network.layout.clusters.meaning': 'les notions regroupées par domaine, sans racine',
  'network.layout.tree.label': 'Arbre',
  'network.layout.tree.meaning':
    'la notion racine au centre, ses connexions en branches autour d’elle ; chaque '
      + 'domaine nommé une fois, sur son plus grand groupe de notions reliées',
  'network.kind.transfer':
    'la première notion a été réutilisée dans le contexte de la seconde',
  'network.kind.prerequisite': 'la première notion est nécessaire pour comprendre la seconde',
  'network.kind.instance': 'la première notion illustre le principe qu’est la seconde',
  'network.kind.complementary': 'les deux notions se combinent, avec une valeur ajoutée',
  'network.kind.analogous':
    'les deux notions ont la même structure ; la limite dit ce qui empêche de transposer',
  'network.kind.unknown': 'type de lien inconnu du suivi',
  'network.link_status.demonstrated':
    'lien utilisé avec succès dans un exercice ou un projet, preuve citée',
  'network.link_status.recognized': 'lien énoncé par Louis lui-même',
  'network.link_status.theoretical': 'lien proposé par Claude, pas encore constaté',
  'network.link_status.unknown': 'statut inconnu du suivi',
  'network.link.related': 'lié à',
  'network.status_unknown': 'statut inconnu ({code})',
  'network.cluster.untracked': 'Notions absentes du suivi',
  'network.cluster.missing_card': '{card} (carte absente du suivi)',
  'network.cluster.no_section': 'Sans section',
  'network.cluster.off_card': '{section}, hors carte',
  'network.no_data': 'Aucune donnée disponible.',
  'network.proof_tip': 'Référence de la preuve dans le suivi : session, notion, puis mesure.',
  'network.limit_tip': 'Ce qui empêche de transposer telle quelle une notion vers l’autre.',
  'network.definition_tip': '« {label} » : {meaning}.',
  'network.no_connection': 'Aucune connexion à afficher.',
  'network.no_kind': 'Aucun type de lien.',
  'network.no_status': 'Aucun statut de lien.',
  'network.no_proof': 'Aucune preuve enregistrée pour ce lien.',
  'network.show_proof': 'Voir la preuve',
  'network.proof': 'Preuve',
  'network.limit': 'Limite',
  'network.close_connection': 'Fermer la connexion',
  'network.connection': 'Connexion',
  'network.detail_kind': 'Type : {kind}',
  'network.detail_status': 'Statut : {status}',
  'network.scope.all.one': '{count} connexion',
  'network.scope.all.other': '{count} connexions',
  'network.scope.node.one': '{count} connexion de « {name} »',
  'network.scope.node.other': '{count} connexions de « {name} »',
  'network.scope.kind.one': '{count} connexion de type « {kind} » sur {total}',
  'network.scope.kind.other': '{count} connexions de type « {kind} » sur {total}',
  'network.missing_panel': "Section « {section} » absente de l'état : rien à afficher ici.",
  'network.missing_section': "Section « {section} » absente de l'état.",
  'network.node_tip': '{name}. État : {state}.',
  'network.node_untracked': 'absente du suivi',
  'network.no_relation': 'Aucune relation entre notions dans le suivi.',
  'network.root': 'Racine : {name}',
  'network.no_root': 'Sans racine : notions groupées par domaine.',
  'network.stage_unavailable':
    'Vue 3D indisponible : {message} La liste « Connexions » reste utilisable.',
  'network.stage_back': 'Voir la roue des domaines',
  'scene.no_three':
    'La bibliothèque three.js n’a pas été chargée : vendor/three.min.js est absent ou '
      + 'illisible.',
  'scene.no_controls':
    'Les contrôles de caméra n’ont pas été chargés : vendor/OrbitControls.js est absent '
      + 'ou illisible.',
  'scene.no_webgl': 'WebGL est indisponible dans ce navigateur ({message}).',
  'scene.canvas_label':
    'Vue 3D du réseau ; la liste « Connexions » donne le même contenu au clavier.',
  'scene.context_lost':
    'Le contexte WebGL a été perdu (pilote graphique réinitialisé ou mémoire graphique '
      + 'saturée).',
  'scene.missing_token': 'Jeton CSS {token} absent : css/base.css n’est pas chargé.',
  'scene.no_canvas': 'Le canevas 2D est indisponible pour dessiner les nœuds.',
  'page.loading': 'Chargement…',
  'page.skip_content': 'Aller au contenu',
  'page.main_nav': 'Navigation principale',
  'page.menu': 'Menu',
  'lang.group': 'Langue',
  'lang.fr': 'FR, français',
  'lang.en': 'EN, anglais',
  'network.page.title': 'Réseau des notions, Système de progression',
  'network.page.name': 'Réseau des notions',
  'network.page.skip': 'Aller aux connexions',
  'network.page.links': 'Liens',
  'network.page.layout': 'Disposition',
  'network.page.kinds': 'Types, cliquer pour filtrer',
  'network.page.statuses': 'Statuts',
  'network.page.show_all': 'Tout afficher',
  'network.page.reset_view': 'Recadrer la vue',
  'network.page.hint': 'Glisser pour tourner, molette pour zoomer, clic droit pour déplacer.',
  'network.page.hint_touch':
    'Un doigt pour tourner, deux doigts pour zoomer et déplacer. Pour faire défiler la '
      + 'page, glissez en dehors de la scène.',
  'network.page.connections': 'Connexions',
  'network.page.center_node': 'Centrer l’arbre sur cette notion',
  'notfound.page_title': 'Adresse introuvable, Système de progression',
  'notfound.title': 'Adresse introuvable',
  'notfound.message':
    'Cette adresse n’existe pas sur le site. Elle a peut-être été mal saisie : '
      + 'l’accueil donne accès à toutes les pages.',
  'notfound.home': 'Retour à l’accueil',
  'certinfo.CLA.name': 'C Certified Associate Programmer',
  'certinfo.CLA.attests':
    'Atteste la capacité à écrire des programmes C corrects et efficaces : types, '
      + 'contrôle, pointeurs, fonctions, mémoire dynamique, fichiers et préprocesseur.',
  'certinfo.CLA.org': 'C++ Institute (OpenEDG)',
  'certinfo.CLA.exam':
    'CLA-11-03 : 40 questions à choix unique ou multiple, 65 min (+ environ 10 min '
      + "d'accueil), seuil 70 %, en anglais, via Pearson VUE.",
  'certinfo.CLA.price': 'À partir de 325 USD',
  'certinfo.CLP.name': 'C Certified Professional Programmer',
  'certinfo.CLP.attests':
    'Atteste des compétences avancées en C pour des logiciels efficaces, portables et '
      + 'fiables : C moderne, techniques de bas niveau et opérations système.',
  'certinfo.CLP.org': 'C++ Institute (OpenEDG)',
  'certinfo.CLP.exam':
    'CLP-12-01 : 55 questions à choix unique ou multiple, 65 min (+ environ 10 min '
      + "d'accueil), seuil 70 %, en anglais, via Pearson VUE.",
  'certinfo.CLP.price': 'À partir de 325 USD',
  'certinfo.CPA.name': 'C++ Certified Associate Programmer',
  'certinfo.CPA.attests':
    'Atteste la capacité à réaliser des tâches de programmation en C++ avec les '
      + 'notions de base et les principes de la programmation orientée objet.',
  'certinfo.CPA.org': 'C++ Institute (OpenEDG)',
  'certinfo.CPA.exam':
    'CPA-21-02 : 40 questions à choix unique ou multiple, 65 min (+ environ 10 min '
      + "d'accueil), seuil 70 %, en anglais, via Pearson VUE ou OnVUE en ligne.",
  'certinfo.CPA.price': 'À partir de 325 USD',
  'certinfo.CPP.name': 'C++ Certified Professional Programmer',
  'certinfo.CPP.attests':
    'Atteste la maîtrise avancée du C++ moderne : bibliothèque STL, algorithmes, '
      + 'gestion de la mémoire, templates et entrées-sorties.',
  'certinfo.CPP.org': 'C++ Institute (OpenEDG)',
  'certinfo.CPP.exam':
    'CPP-22-02 : 40 questions à choix unique ou multiple, 65 min (+ environ 10 min '
      + "d'accueil), seuil 70 %, en anglais, via Pearson VUE.",
  'certinfo.CPP.price': 'À partir de 325 USD',
  'certinfo.FCC-BE.name': 'Back-End Development and APIs Certification',
  'certinfo.FCC-BE.attests':
    'Atteste les bases du développement côté serveur et des API, avec Node.js et '
      + 'Express, par des projets obligatoires et un examen.',
  'certinfo.FCC-BE.org': 'freeCodeCamp',
  'certinfo.FCC-BE.exam':
    "Version 9 : 5 projets obligatoires, puis un examen sur l'application de bureau de "
      + 'freeCodeCamp, en anglais ; une tentative par semaine.',
  'certinfo.FCC-BE.price': 'Gratuite',
  'certinfo.SYMF.name': 'Symfony Certification',
  'certinfo.SYMF.attests':
    'Atteste la connaissance de Symfony, délivrée par son éditeur, au niveau « '
      + 'Advanced Developer » ou « Expert Developer » selon le score.',
  'certinfo.SYMF.org': 'Symfony (Symfony SAS)',
  'certinfo.SYMF.exam':
    'Symfony 6, 7 ou 8 : 75 questions sur 14 thèmes, 90 min, en anglais, en ligne avec '
      + 'surveillance par webcam ; seuil non communiqué.',
  'certinfo.SYMF.price': '250 €',
  'certinfo.JSA.name': 'Certified Associate JavaScript Programmer',
  'certinfo.JSA.attests':
    'Atteste la maîtrise de la programmation orientée objet en JavaScript, des objets '
      + "natifs et des fonctions avancées, dont l'asynchrone.",
  'certinfo.JSA.org': 'JS Institute (OpenEDG)',
  'certinfo.JSA.exam':
    "JSA-41-01 : 40 questions à choix unique ou multiple, 60 min (+ 5 min d'accueil), "
      + 'seuil 70 %, via TestNow, OnVUE en ligne ou centre Pearson VUE.',
  'certinfo.JSA.price': 'À partir de 295 USD',
  'certinfo.JSE.name': 'Certified Entry-Level JavaScript Programmer',
  'certinfo.JSE.attests':
    'Atteste la compréhension de la syntaxe de base de JavaScript et la capacité à '
      + 'concevoir, développer et remanier des programmes simples.',
  'certinfo.JSE.org': 'JS Institute (OpenEDG)',
  'certinfo.JSE.exam':
    "JSE-40-01 : 30 questions à choix unique ou multiple, 40 min (+ 5 min d'accueil), "
      + 'seuil 70 %, en ligne via TestNow.',
  'certinfo.JSE.price': 'À partir de 69 USD',
  'certinfo.LFCS.name': 'Linux Foundation Certified System Administrator',
  'certinfo.LFCS.attests':
    "Atteste des compétences pratiques d'administration Linux : déploiement, réseau, "
      + 'stockage, commandes essentielles, utilisateurs et groupes.',
  'certinfo.LFCS.org': 'The Linux Foundation',
  'certinfo.LFCS.exam':
    'Épreuve pratique en ligne de commande, 17 à 20 tâches, 2 h, seuil 67 %, en ligne '
      + 'avec surveillance à distance.',
  'certinfo.LFCS.price': '445 USD (examen seul)',
  'certinfo.LPIC-1.name': 'Linux Professional Institute LPIC-1',
  'certinfo.LPIC-1.attests':
    'Atteste la capacité à effectuer la maintenance en ligne de commande, installer et '
      + 'configurer un ordinateur Linux et configurer un réseau de base.',
  'certinfo.LPIC-1.org': 'Linux Professional Institute (LPI)',
  'certinfo.LPIC-1.exam':
    'Version 5.0, examens 101-500 et 102-500 : 60 questions et 90 min chacun, seuil '
      + '500 sur 800, en centre Pearson VUE ou en ligne (OnVUE).',
  'certinfo.LPIC-1.price':
    'Selon le pays : de 132 à 200 USD par examen ou tarif en monnaie locale ; 2 '
      + 'examens requis',
  'certinfo.RHCSA.name': 'Red Hat Certified System Administrator',
  'certinfo.RHCSA.attests':
    "Atteste la capacité à effectuer les tâches essentielles d'administration système "
      + 'dans des environnements Red Hat Enterprise Linux.',
  'certinfo.RHCSA.org': 'Red Hat',
  'certinfo.RHCSA.exam':
    "EX200 : épreuve pratique sur Red Hat Enterprise Linux 10, en centre d'examen ou à "
      + 'distance.',
  'certinfo.RHCSA.price': 'Non relevé : à consulter auprès de Red Hat',
  'certinfo.PCAP.name': 'Certified Associate Python Programmer',
  'certinfo.PCAP.attests':
    'Atteste un niveau intermédiaire en Python : modules, exceptions, chaînes, '
      + 'programmation orientée objet, fichiers, tests et débogage.',
  'certinfo.PCAP.org': 'Python Institute (OpenEDG)',
  'certinfo.PCAP.exam': 'PCAP-31-04 : 42 questions, 65 min, seuil 72 %, en ligne via TestNow.',
  'certinfo.PCAP.price': 'À partir de 295 USD',
  'certinfo.PCEP.name': 'Certified Entry-Level Python Programmer',
  'certinfo.PCEP.attests':
    'Atteste les bases de Python : syntaxe, types de données, contrôle de flux, '
      + 'collections, fonctions, exceptions et fichiers.',
  'certinfo.PCEP.org': 'Python Institute (OpenEDG)',
  'certinfo.PCEP.exam': 'PCEP-30-03 : 35 questions, 50 min, seuil 70 %, en ligne via TestNow.',
  'certinfo.PCEP.price': 'À partir de 69 USD',
  'certinfo.PCPP1.name': 'Certified Professional Python Programmer : Software Development',
  'certinfo.PCPP1.attests':
    'Atteste la programmation Python avancée et les compétences pour développer, '
      + 'intégrer, améliorer et maintenir des applications robustes.',
  'certinfo.PCPP1.org': 'Python Institute (OpenEDG)',
  'certinfo.PCPP1.exam': 'PCPP1-32-102 : 45 questions, seuil 72 %, via TestNow.',
  'certinfo.PCPP1.price': 'À partir de 295 USD',
  'certinfo.PCPP2.name': 'Certified Professional Python Programmer : Systems Engineering',
  'certinfo.PCPP2.attests':
    'Atteste des compétences avancées pour construire, optimiser, sécuriser, dépanner '
      + 'et exploiter des applications et services Python complexes.',
  'certinfo.PCPP2.org': 'Python Institute (OpenEDG)',
  'certinfo.PCPP2.exam':
    'PCPP2-32-202 (essai sur un marché restreint) : 50 questions, 90 min, seuil 72 %, '
      + 'via TestNow.',
  'certinfo.PCPP2.price': 'Non confirmé par l’organisme',
};

/* Sans window sous Node, où les scripts de la page replient sur ce fichier. */
if (typeof window !== 'undefined') window.STRINGS_FR = STRINGS_FR;

if (typeof module !== 'undefined') {
  module.exports = STRINGS_FR;
}
