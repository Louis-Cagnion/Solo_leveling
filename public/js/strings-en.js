'use strict';

/* Textes en anglais de la page, à clés plates, lus par i18n.js. */
window.STRINGS_EN = {
  'reason.api_unavailable': '42 API data unavailable.',
  'reason.xp_interpolated': 'Value linearly interpolated between two levels of the XP table.',
  'reason.third_party_table':
    'Estimate based on third-party 42 data (XP table or project catalogue).',
  'reason.ia_rate': 'Average AI rate of the rated lines in the history.',
  'reason.below_threshold': 'Minimum threshold not reached.',
  'reason.certification_list_unreadable': 'The card’s certification list is unreadable.',
  'reason.no_certification_notion': 'No concept cites this certification code.',
  'reason.full_list_unavailable': 'Full achievement list unavailable.',
  'reason.no_personal_project': 'No personal or professional project recorded.',
  'reason.card_unmeasurable': 'Card or concept data unusable: cannot be measured.',
  'reason.cursus_absent': '42 cursus missing from the profile.',
  'reason.level_invalid': '42 level missing or invalid.',
  'reason.xp_table_unavailable': 'XP table unavailable.',
  'reason.level_out_of_table': 'Level outside the XP table.',
  'reason.xp_out_of_table': 'XP outside the XP table.',
  'reason.xp_invalid': 'XP cannot be computed: source data unreadable or invalid.',
  'reason.tier_fallback': 'Tier estimated from concepts, as no level fact is recorded.',
  'reason.half_tier_rule': 'Estimate based on half of the concepts in a tier.',
  'reason.empty_tier': 'This card tier contains no concept.',
  'reason.level_fact_missing': 'No level fact recorded in the events.',
  'reason.card_rank_missing': 'The rank of at least one card is unusable.',
  'reason.no_cards': 'No card received: the title cannot be assessed.',
  'reason.no_achievements': 'No achievement to display.',
  'reason.ia_history_missing':
    'AI history missing, unreadable or without any line for this project.',
  'reason.ia_no_rated_line': 'No rated line in the AI history for this project.',
  'reason.ambiguous_project_key':
    'Ambiguous project name: several spellings in the AI history.',
  'reason.duplicates_42_project':
    'Personal project repeating a validated 42 project: not counted.',
  'reason.equivalent_unknown': '42 equivalent not found or project catalogue unavailable.',
  'reason.base_xp_invalid': 'Invalid base XP in the 42 project catalogue.',
  'reason.suspect_date': 'Project date missing, unreadable or outside the accepted range.',
  'reason.xp_below_anchor': 'System XP is below the anchor point: no level is made up.',
  'reason.anchor_at_target': 'The anchor point has already reached the target.',
  'reason.calibration_provisional':
    'Provisional calibration: not enough delivered projects or elapsed time yet.',
  'reason.pace_invalid': 'Calibration pace cannot be computed: anchor point unchanged.',
  'reason.no_anchor': 'No usable anchor point.',
  'reason.events_unreadable': 'Events unreadable: whether it was obtained is unknown.',
  'status.observed': 'observed',
  'status.estimated': 'estimated',
  'status.insufficient': 'insufficient',
  'status.unmeasurable': 'not measurable',
  'state.discovered': 'discovered',
  'state.in_progress': 'in progress',
  'state.understood': 'understood',
  'state.applied': 'applied',
  'state.retained': 'retained',
  'state.transferred': 'transferred',
  'state.transcended': 'transcended',
  'state.unmet': 'not encountered',
  'tier.beginner': 'beginner',
  'tier.intermediate': 'intermediate',
  'tier.advanced': 'advanced',
  'project.delivered': 'delivered',
  'project.abandoned': 'abandoned',
  'source_state.ok': 'read',
  'source_state.cache': 'read from cache',
  'source_state.absent': 'missing',
  'source_state.unavailable': 'unavailable',
  'model.no_reason': 'reason not provided',
  'model.progress.one': '{count} concept / {total}',
  'model.progress.other': '{count} concepts / {total}',
  'model.source_state': 'source “{label}” {state}',
  'model.obtained': 'obtained',
  'model.not_obtained': 'not obtained',
  'cert_state.unmeasurable': 'accessibility not measurable',
  'cert_state.locked': 'not accessible',
  'cert_state.accessible': 'accessible',
  'cert_state.obtained': 'obtained',
  'rank_condition.e': 'one concept of the card started',
  'rank_condition.d': 'all beginner concepts at “understood” or higher',
  'rank_condition.c': 'intermediate tier validated',
  'rank_condition.b': 'at least half of advanced concepts at “applied” or higher',
  'rank_condition.a': 'advanced tier validated',
  'rank_condition.s': 'transcended tier validated',
  'rank_condition.nation': 'card certifications obtained; S is enough if the card has none',
  'source.history': 'AI history',
  'source.professor': '/professor tracking',
  'source.api42': '42 intranet API',
  'source.xp_table': 'XP table',
  'proof.source.mesure': 'Measurement',
  'proof.source.usage': 'Use',
  'proof.source.transfert': 'Transfer',
  'proof.source.reprise': 'Carried over',
  'proof.source.diagnostic': 'Diagnostic',
  'proof.source.projet': 'Project',
  'proof.source.attestation': 'Attestation',
  'proof.kind.comprise': 'Understood',
  'proof.kind.appliquee': 'Applied',
  'proof.kind.retenue': 'Retained',
  'proof.kind.transfert': 'Transfer',
  'proof.kind.transcendee': 'Transcended',
  'coverage.measured.one': '{count} of {total} concepts measured',
  'coverage.measured.other': '{count} of {total} concepts measured',
  'coverage.not_assessed': 'Not assessed',
  'link.prerequisite.label': 'prerequisite',
  'link.prerequisite.outgoing': 'prerequisite of',
  'link.prerequisite.incoming': 'has prerequisite',
  'link.transfer.label': 'transfer',
  'link.transfer.outgoing': 'transfers to',
  'link.transfer.incoming': 'receives a transfer from',
  'link.complementary.label': 'complementary',
  'link.complementary.both': 'complementary to',
  'link.instance.label': 'instance of',
  'link.instance.outgoing': 'instance of',
  'link.instance.incoming': 'has instance',
  'link.analogous.label': 'analogous',
  'link.analogous.both': 'analogous to',
  'link_status.demonstrated': 'demonstrated',
  'link_status.recognized': 'recognized',
  'link_status.theoretical': 'theoretical',
  'dom.escape_key': 'Esc',
  'failure.title': 'Unable to load',
  'failure.retry': 'Retry',
  'failure.unknown_version': 'unknown',
  'failure.unsupported_schema':
    'The data file uses an unknown schema version ({version}), so the page cannot display it.',
  'failure.unreadable':
    'The site data file is missing or unreadable, so the page cannot be displayed.',
  'failure.message': '{cause} “Retry” reloads the page.',
  'common.no_data': 'No data available',
  'progress.unmeasurable': 'Progress not measurable',
  'progress.unmeasurable_reason': 'Progress not measurable: {reason}.',
  'wheel.gap.notions': 'the tracked concepts are unavailable',
  'wheel.gap.rules': 'the tracking rules are unavailable',
  'wheel.gap.unreadable_states': 'the state of the tracked concepts is not measurable',
  'wheel.next_rank.counted': 'Next rank: {rank}, progress {value} / {total}',
  'wheel.next_rank.unlock': 'To unlock rank {rank}: {condition}',
  'wheel.next_rank.rank': 'Next rank: {rank}',
  'wheel.next_rank.action': 'To unlock rank {rank}: {condition}',
  'wheel.next_rank.first': 'To earn rank E: start learning at least one concept on this card.',
  'wheel.next_rank.coverage.one': (
    'To display {target}, assess at least {count} beginner concept ({coverage}).'
  ),
  'wheel.next_rank.coverage.other': (
    'To display {target}, assess at least {count} beginner concepts ({coverage}).'
  ),
  'wheel.next_rank.coverage_rank': 'rank {rank}',
  'wheel.next_rank.coverage_any_rank': 'a rank',
  'wheel.next_rank.unavailable': (
    'The next rank requirement is unavailable. Check the tracking data.'
  ),
  'wheel.next_rank.bench': (
    'Rank {rank}: pass the {level} assessment (new exercises, no AI)'
  ),
  'wheel.next_rank.bench_ready': 'Assessment available: all required thresholds are met',
  'wheel.next_rank.bench_waiting': 'Before the assessment: {requirements}',
  'wheel.next_rank.bench_requirement': (
    'concepts in the {tier} tier at “{state}” or higher'
  ),
  'wheel.next_rank.bench_empty': 'empty {tier} tier',
  'wheel.bench_level.C': 'intermediate',
  'wheel.bench_level.A': 'advanced',
  'wheel.bench_level.S': 'transcended',
  'wheel.next_rank.uncounted': 'Progress not quantified: {reason}',
  'wheel.next_rank.unknown_total': 'unknown total',
  'wheel.rank.none': 'no rank',
  'wheel.rank.missing': 'rank {status}',
  'wheel.rank.value': 'rank {rank}, {status}',
  'wheel.level_42': '42 level',
  'wheel.system': 'System',
  'wheel.open_status': 'Open status',
  'wheel.ladder_step': '{rank}: {condition}.',
  'wheel.heading': 'Domain wheel',
  'wheel.cards_section_missing': 'the cards section is missing',
  'wheel.no_card': 'the tracking contains no card',
  'wheel.no_domain': 'No domain available: {reason}.',
  'wheel.legend':
    'Ranks are observed unless stated otherwise. Edge of each domain: its four tiers.',
  'section.proof.discovered': 'no measured fact',
  'section.proof.in_progress': 'at least one measured fact, whatever its value',
  'section.proof.understood':
    'explanation scored at least 4 out of 5, or a full recall after 21 days or more',
  'section.proof.applied':
    'understood and used in practice, in an exercise, a task or a project',
  'section.proof.retained':
    'applied and two recalls passed, one of them after 21 days or more',
  'section.proof.transferred':
    'retained and an exercise passed outside the learning context',
  'section.proof.transcended':
    'transferred (or transfer not applicable), perfect explanation and a recall passed '
      + 'after 60 days or more',
  'section.proof.unmet': 'never encountered in a session',
  'section.practice_tip': 'Date of the last session in which the concept was worked on.',
  'section.state_proof': '“{state}”: {proof}.',
  'section.state_legend': 'Concept states',
  'section.notion_tip':
    '{label}.\nState: {state}.',
  'section.detail': 'Details',
  'section.rank_count': 'Rank {rank}: {value}/{total}',
  'section.bench_summary': 'Bench {rank} passed: {first}/{total} first try · ≈ {time}',
  'section.bench_date': 'Taken on {date}',
  'section.bench_attempt': 'Attempts: {count} · {time} (estimated)',
  'section.seen_on': 'seen on {date}',
  'section.proof_main': 'Proof',
  'section.proof_others': 'Other proofs',
  'section.notions_title': 'Concepts',
  'section.benches_title': 'Benches',
  'section.rank_bench_count': 'Bench {rank}: {value}/{total}',
  'section.rank_state': 'at least “{state}”',
  'section.rank_none': 'Rank {rank}: tier not required',
  'section.tier_order': (
    'Concepts listed in the planned learning order, from the basics to the most '
    + 'specialised, whatever their state.'
  ),
  'section.pager': 'Pages of the {tier} tier',
  'section.page_prev': 'Previous page',
  'section.page_next': 'Next page',
  'section.page_shown': '{shown}/{total}',
  'section.page_shown_label': '{shown} concepts shown of {total}',
  'section.empty_tier': 'No concept in this tier.',
  'section.notions_unavailable': 'Concepts unavailable.',
  'section.rank': 'Rank {rank}',
  'section.no_rank': 'No rank',
  'section.no_tier': 'No tier available for this domain.',
  'section.back_to_wheel': 'Back to the wheel',
  'section.never': 'never',
  'section.no_proof': 'No proof',
  'section.proofs_tip':
    'Proofs held by the concept, with their source and date.\n'
      + 'A proof held beyond the first one that is missing is shown too, without raising '
      + 'the state.\n'
      + 'The most recent shows first; its arrow unfolds the older ones.',
  'section.column.notion': 'Concept',
  'section.column.state': 'State',
  'section.column.proofs': 'Proofs',
  'section.column.last_practice': 'Last practice',
  'section.back_to': 'Back to {name}',
  'section.tier_heading': '{name}, {tier} tier',
  'section.tier_notions': 'Tier concepts',
  'certs.tip.unmeasurable':
    'The concepts of this certification are not in the data: the System cannot tell '
      + 'whether it is accessible.',
  'certs.tip.locked':
    'Known skills do not cover the certification yet: each of its concepts must reach '
      + 'the required state.',
  'certs.tip.accessible':
    'Known skills cover the certification.\n'
      + 'Before taking it: a mock exam passed at the official threshold (/professor '
      + 'method).',
  'certs.tip.obtained':
    'Certification obtained.\n'
      + 'Red: the domain does not meet the rank S conditions yet, certification aside.',
  'certs.tip.crowned':
    'Certification obtained.\n'
      + 'Purple: the domain meets the Nation rank conditions.',
  'certs.note.obtained': 'domain below rank S',
  'certs.note.crowned': 'Nation rank conditions met',
  'certs.obtained_tip':
    'From the most recent to the oldest.\n'
      + 'Red: obtained, the domain does not meet the rank S conditions yet.\n'
      + 'Purple: obtained, the domain meets the Nation rank conditions.',
  'certs.domain_scope_note':
    'The concepts specific to this certification are not in the data: domain progress '
      + 'is shown instead, without the detail of its concepts.',
  'certs.open_domain': 'Open the {name} domain',
  'certs.see_in_titles': 'See among the titles',
  'certs.obtained_on': '{state} on {date}',
  'certs.obtained_undated': '{state}, date unknown',
  'certs.access_unmeasurable': 'Accessibility not measurable: {reason}.',
  'certs.lit.one': '{lit} / {count} concept at least “{threshold}”',
  'certs.lit.other': '{lit} / {count} concepts at least “{threshold}”',
  'certs.lit_domain.one': '{lit} / {count} concept at least “{threshold}” in the domain',
  'certs.lit_domain.other': '{lit} / {count} concepts at least “{threshold}” in the domain',
  'certs.untracked_domain': 'no concept of the domain is tracked',
  'certs.conditions': 'Exam conditions: {conditions}',
  'certs.covered_notions': 'Concepts covered: {titles}.',
  'certs.prerequisites': 'Prerequisites',
  'certs.no_column': 'the card has no “Certifications” column',
  'certs.list_unmeasurable': 'Certifications not measurable: {reason}.',
  'certs.none': 'No recognized certification.',
  'certs.section_title.one': 'Certification',
  'certs.section_title.other': 'Certifications',
  'certs.none_on_cards': 'No certification recognized by the cards.',
  'certs.cards_missing': 'Certifications unavailable: the cards section is missing.',
  'certs.titles': 'Titles',
  'certs.group.obtained': 'Obtained',
  'certs.group.ranked': 'From the closest to the farthest',
  'certs.group.ranked_tip':
    'Sorted automatically by quantified progress: share of the concepts at least '
      + '“{threshold}” in the certification, otherwise in its domain.',
  'certs.group.unmeasurable': 'Not measurable',
  'certs.group.unranked_reason': 'Nothing allows ranking them: {reason}.',
  'certs.group.unranked_untracked':
    'No concept of the domain is tracked: nothing allows ranking them.',
  'certs.other_domains': 'Other domains',
  'certs.info.attests': 'Attests',
  'certs.info.org': 'Organization',
  'certs.info.exam': 'Exam',
  'certs.info.price': 'Price',
  'certs.info.missing': 'No information sheet for this certification.',
  'certs.no_tier': 'No tier',
  'certs.previous': 'Previous certification: {name}',
  'certs.next': 'Next certification: {name}',
  'certs.nav_label': 'Certifications',
  'certs.close': 'Close',
  'effects.limit_broken': 'limit of {limit} exceeded',
  'status_view.answer_42_condition': '42 level of at least {value}',
  'status_view.answer_system_condition': 'rank {rank} on every card',
  'status_view.xp_amount': '{xp} XP',
  'status_view.xp_uncounted': 'not quantified',
  'status_view.xp_missing': '{label}: {reason}',
  'status_view.projects_summary': 'XP per project ({count})',
  'status_view.pages_label': 'XP per project pages, {title}',
  'status_view.page_previous': 'Previous',
  'status_view.page_next': 'Next',
  'status_view.page_number': 'Page {page}',
  'status_view.page_range': '{first} to {last} of {total}',
  'status_view.rank_unmeasurable': 'Rank not measurable',
  'status_view.xp_rule_missing':
    'The target level XP is missing from the data: the rank cannot be measured.',
  'status_view.xp_rule_slice': 'One XP slice per rank, from E to Nation: {xp} XP each.',
  'status_view.xp_rule_target': 'Level {level} is worth {xp} XP.',
  'status_view.no_target': 'Target level: no data available.',
  'status_view.limit_exceeded': 'System limit exceeded',
  'status_view.total_xp': 'Total XP',
  'status_view.obtention_unknown': 'unknown whether obtained',
  'status_view.title_of_scope': '{name} ({scope})',
  'status_view.obtained_on': 'obtained on {date}',
  'status_view.obtained_undated': 'obtained, date unknown',
  'status_view.estimated_state': '{state} (estimated)',
  'status_view.title_obtained': 'Title obtained: {title}',
  'status_view.title_at_stake': 'Title at stake: {title}',
  'status_view.school_won.one': '{count} obtained out of {known}.',
  'status_view.school_won.other': '{count} obtained out of {known}.',
  'status_view.school_apart.one': '{count} not measurable, left out of this count.',
  'status_view.school_apart.other': '{count} not measurable, left out of this count.',
  'status_view.school_unmeasurable': 'No measurable achievement.',
  'status_view.school_optional': 'Optional: they count toward no rank.',
  'status_view.rest_not_obtained': 'Not obtained ({count})',
  'status_view.rest_unmeasurable': 'Not measurable ({count})',
  'status_view.rest_both': 'Not obtained and not measurable ({count})',
  'status_view.incomplete': 'Incomplete list: {reason}.',
  'status_view.school_title': '42 achievements',
  'status_view.school_empty': 'No 42 achievement listed.',
  'status_view.school_show': 'Show the achievements',
  'status_view.achievements_title': 'Achievements',
  'status_view.achievements_rule':
    'One slice per rank over the progress of the “I AM THE ANSWER” titles, in equal '
      + 'shares.\n42 achievements do not count toward this rank.',
  'status_view.projects_section_missing':
    '“projects” section missing from the state: no project to list.',
  'status_view.no_delivered_project': 'No delivered project to list.',
  'status_view.no_project': 'No project to list: {reason}.',
  'status_view.no_project_42': 'No 42 project to list: {reason}.',
  'status_view.source_unknown': 'unknown state',
  'status_view.lines.one': '{count} line',
  'status_view.lines.other': '{count} lines',
  'status_view.observed_on': 'observed on {date}',
  'status_view.sources': 'Sources: {list}.',
  'status_view.heading': 'Status',
  'status_view.system_level': 'System level',
  'status_view.system_rule':
    'Average of the ranks of the wheel domains, rounded to the nearest rank.\n'
      + 'E is worth 1, Nation is worth 7, a domain without a rank is worth 0.',
  'app.title': 'Progression system',
  'app.missing_tier': 'The tracking contains no “{tier}” tier.',
  'app.missing_card': 'The tracking contains no “{card}” domain.',
  'app.not_found': 'Not found',
  'app.back_to_wheel': 'Return to the wheel',
  'app.demo_notice': 'Demo data: back to real data',
  'sound.muted': 'Sound off',
  'sound.on': 'Sound on',
  'events.family.levels': 'Levels',
  'events.family.ranks': 'Ranks',
  'events.family.tiers': 'Tiers',
  'events.family.notions': 'Concepts',
  'events.level_reached': '{gauge}: level {level} reached',
  'events.target_reached': '{gauge}: target level {target} reached',
  'events.target_exceeded': '{gauge}: target level {target} exceeded',
  'events.gauge_rank': '{gauge}: rank {rank}',
  'events.card_rank': '{card}: rank {rank}',
  'events.first_domain_rank': 'First domain at rank {rank}',
  'events.domains_rank_s': '{count} domains at rank S or higher',
  'events.all_domains_rank': 'All domains at rank {rank} or higher',
  'events.all_domains_nation': 'All domains at Nation rank',
  'events.half_domains_nation': 'Half of the domains at Nation rank',
  'events.tier_complete': '{card}, {tier} tier: complete',
  'events.tier_color': '{card}, {tier} tier: new color, all its concepts at least “{state}”',
  'events.tier_max': '{card}, {tier} tier: maximum level, all its concepts “{state}”',
  'events.domain_max': '{card}: all its tiers at maximum level',
  'events.first_card_notion': '{card}: first concept started',
  'events.domain_crowned': '{card}: domain crowned, all its concepts at least “{state}”',
  'events.wheel_crowned': 'Wheel crowned: every domain is',
  'events.first_notion': 'First “{state}” concept',
  'events.notions_cap': '{count} concepts at least “{state}”',
  'events.cert_accessible': '{cert} certification: accessible',
  'events.cert_obtained': '{cert} certification: obtained',
  'events.cert_crowned': '{cert} certification: turned from red to purple',
  'events.cert_unnamed': 'unnamed',
  'events.domain_certs': '{card}: all its certifications obtained',
  'events.first_cert': 'First certification obtained',
  'events.title_obtained': 'Title obtained: {title}',
  'events.title_share.quarter': '{title}: a quarter of the way done',
  'events.title_share.half': '{title}: halfway there',
  'events.title_share.three_quarters': '{title}: three quarters of the way done',
  'events.achievement': '42 achievement obtained: {achievement}',
  'events.achievement_titled': '42 achievement obtained: {achievement}, title “{title}”',
  'inbox.title': 'Events',
  'inbox.new': 'new',
  'inbox.empty': 'No event: the box fills up when a value progresses between two visits.',
  'inbox.unavailable':
    'Browser storage is unavailable: events cannot be tracked from one visit to the next.',
  'inbox.button_unread.one': 'Events, {count} new',
  'inbox.button_unread.other': 'Events, {count} new',
  'inbox.announce_title': 'Events unlocked',
  'inbox.total.one': 'One unlock since your last visit.',
  'inbox.total.other': '{count} unlocks since your last visit.',
  'inbox.more.one': 'And {count} more in the “Events” box.',
  'inbox.more.other': 'And {count} more in the “Events” box.',
  'sync.title': 'Synchronization',
  'sync.state.off': 'off',
  'sync.state.ok': 'on',
  'sync.state.check': 'to check',
  'sync.label': 'Synchronization key',
  'sync.hint':
    'Paste the key once per browser: your events then follow you from one browser '
      + 'to another. The key is never displayed.',
  'sync.save': 'Save the key',
  'sync.remove': 'Remove the key',
  'sync.retry': 'Try again',
  'sync.malformed':
    'Malformed key: 20 to 128 characters, letters, digits, hyphen or underscore.',
  'sync.storage_refused': 'The browser refuses to keep the key: synchronization stays off.',
  'sync.status.off': 'No key in this browser: events stay here.',
  'sync.status.checking': 'Checking with the synchronization service…',
  'sync.status.idle': 'Key saved, not checked yet.',
  'sync.status.ok': 'Events follow you from one browser to another.',
  'sync.status.unauthorized':
    'The service refuses this key. Paste the right key or remove it; this browser’s '
      + 'events are kept.',
  'sync.status.unreachable':
    'The synchronization service is unreachable. This browser’s events are kept; '
      + 'try again, or wait for the next visit.',
  'sync.status.timeout':
    'The synchronization service did not answer within 3 seconds. This browser’s '
      + 'events are kept; try again, or wait for the next visit.',
  'sync.status.invalid':
    'The synchronization service’s answer is unreadable. This browser’s events are '
      + 'kept; try again later.',
  'sync.status.too_large':
    'The memory is too large for the synchronization service. Events stay in this '
      + 'browser.',
  'network.layout.clusters.label': 'Clusters',
  'network.layout.clusters.meaning': 'concepts grouped by domain, without a root',
  'network.layout.tree.label': 'Tree',
  'network.layout.tree.meaning':
    'the root concept at the center, its connections branching around it; each domain '
      + 'named once, on its largest group of linked concepts',
  'network.kind.transfer': 'the first concept was reused in the context of the second',
  'network.kind.prerequisite': 'the first concept is needed to understand the second',
  'network.kind.instance':
    'the first concept illustrates the principle that the second one is',
  'network.kind.complementary': 'the two concepts combine, with added value',
  'network.kind.analogous':
    'the two concepts share the same structure; the limit says what prevents transposing',
  'network.kind.unknown': 'link type unknown to the tracking',
  'network.link_status.demonstrated':
    'link used successfully in an exercise or a project, with the proof cited',
  'network.link_status.recognized': 'link stated by Louis himself',
  'network.link_status.theoretical': 'link suggested by Claude, not observed yet',
  'network.link_status.unknown': 'status unknown to the tracking',
  'network.link.related': 'linked to',
  'network.status_unknown': 'unknown status ({code})',
  'network.cluster.untracked': 'Concepts missing from the tracking',
  'network.cluster.missing_card': '{card} (card missing from the tracking)',
  'network.cluster.no_section': 'No section',
  'network.cluster.off_card': '{section}, off card',
  'network.no_data': 'No data available.',
  'network.proof_tip':
    'Reference of the proof in the tracking: session, concept, then measure.',
  'network.limit_tip': 'What prevents transposing one concept to the other as it is.',
  'network.definition_tip': '“{label}”: {meaning}.',
  'network.no_connection': 'No connection to display.',
  'network.no_kind': 'No link type.',
  'network.no_status': 'No link status.',
  'network.no_proof': 'No proof recorded for this link.',
  'network.show_proof': 'Show the proof',
  'network.proof': 'Proof',
  'network.limit': 'Limit',
  'network.close_connection': 'Close the connection',
  'network.connection': 'Connection',
  'network.detail_kind': 'Type: {kind}',
  'network.detail_status': 'Status: {status}',
  'network.scope.all.one': '{count} connection',
  'network.scope.all.other': '{count} connections',
  'network.scope.node.one': '{count} connection for “{name}”',
  'network.scope.node.other': '{count} connections for “{name}”',
  'network.scope.kind.one': '{count} connection of type “{kind}” out of {total}',
  'network.scope.kind.other': '{count} connections of type “{kind}” out of {total}',
  'network.missing_panel':
    '“{section}” section missing from the state: nothing to display here.',
  'network.missing_section': '“{section}” section missing from the state.',
  'network.node_tip': '{name}. State: {state}.',
  'network.node_untracked': 'missing from the tracking',
  'network.no_relation': 'No relation between concepts in the tracking.',
  'network.root': 'Root: {name}',
  'network.no_root': 'No root: concepts grouped by domain.',
  'network.stage_unavailable':
    '3D view unavailable: {message} The “Connections” list remains usable.',
  'network.stage_back': 'View the domain wheel',
  'scene.no_three':
    'The three.js library was not loaded: vendor/three.min.js is missing or unreadable.',
  'scene.no_controls':
    'The camera controls were not loaded: vendor/OrbitControls.js is missing or unreadable.',
  'scene.no_webgl': 'WebGL is unavailable in this browser ({message}).',
  'scene.canvas_label':
    '3D view of the network; the “Connections” list gives the same content by keyboard.',
  'scene.context_lost':
    'The WebGL context was lost (graphics driver reset or graphics memory full).',
  'scene.missing_token': 'CSS token {token} missing: css/base.css is not loaded.',
  'scene.no_canvas': 'The 2D canvas is unavailable to draw the nodes.',
  'page.loading': 'Loading…',
  'page.skip_content': 'Skip to content',
  'page.main_nav': 'Main navigation',
  'page.menu': 'Menu',
  'lang.group': 'Language',
  'lang.fr': 'FR, French',
  'lang.en': 'EN, English',
  'network.page.title': 'Concept network, Progression system',
  'network.page.name': 'Concept network',
  'network.page.skip': 'Skip to connections',
  'network.page.links': 'Links',
  'network.page.layout': 'Layout',
  'network.page.kinds': 'Types, click to filter',
  'network.page.statuses': 'Statuses',
  'network.page.show_all': 'Show all',
  'network.page.reset_view': 'Reset the view',
  'network.page.hint': 'Drag to rotate, scroll to zoom, right-click to pan.',
  'network.page.hint_touch':
    'One finger to rotate, two fingers to zoom and move. To scroll the page, swipe '
      + 'outside the scene.',
  'network.page.connections': 'Connections',
  'network.page.center_node': 'Center the tree on this concept',
  'notfound.page_title': 'Address not found, Progression system',
  'notfound.title': 'Address not found',
  'notfound.message':
    'This address does not exist on the site. It may have been mistyped: '
      + 'the home page gives access to every page.',
  'notfound.home': 'Back to the home page',
  'certinfo.CLA.name': 'C Certified Associate Programmer',
  'certinfo.CLA.attests':
    'Validates the ability to write correct, efficient C programs: data types, control '
      + 'flow, pointers, functions, dynamic memory, files and the preprocessor.',
  'certinfo.CLA.org': 'C++ Institute (OpenEDG)',
  'certinfo.CLA.exam':
    'CLA-11-03: 40 single- and multiple-select questions, 65 min (+ about 10 min '
      + 'tutorial), 70% to pass, in English, via Pearson VUE.',
  'certinfo.CLA.price': 'From USD 325',
  'certinfo.CLP.name': 'C Certified Professional Programmer',
  'certinfo.CLP.attests':
    'Validates advanced C skills for efficient, portable and reliable software: modern '
      + 'C features, low-level techniques and system-level operations.',
  'certinfo.CLP.org': 'C++ Institute (OpenEDG)',
  'certinfo.CLP.exam':
    'CLP-12-01: 55 single- and multiple-select questions, 65 min (+ about 10 min '
      + 'tutorial), 70% to pass, in English, via Pearson VUE.',
  'certinfo.CLP.price': 'From USD 325',
  'certinfo.CPA.name': 'C++ Certified Associate Programmer',
  'certinfo.CPA.attests':
    'Verifies the ability to complete coding tasks using core C++ programming concepts '
      + 'and the fundamental principles of object-oriented programming.',
  'certinfo.CPA.org': 'C++ Institute (OpenEDG)',
  'certinfo.CPA.exam':
    'CPA-21-02: 40 single- and multiple-choice questions, 65 min (+ about 10 min '
      + 'tutorial), 70% to pass, in English, via Pearson VUE or OnVUE online.',
  'certinfo.CPA.price': 'From USD 325',
  'certinfo.CPP.name': 'C++ Certified Professional Programmer',
  'certinfo.CPP.attests':
    'Validates advanced skills in modern C++: the Standard Template Library, '
      + 'algorithms, memory management, templates and advanced I/O.',
  'certinfo.CPP.org': 'C++ Institute (OpenEDG)',
  'certinfo.CPP.exam':
    'CPP-22-02: 40 single- and multiple-choice questions, 65 min (+ about 10 min '
      + 'tutorial), 70% to pass, in English, via Pearson VUE.',
  'certinfo.CPP.price': 'From USD 325',
  'certinfo.FCC-BE.name': 'Back-End Development and APIs Certification',
  'certinfo.FCC-BE.attests':
    'Shows the fundamentals of back-end development and APIs, with Node.js and '
      + 'Express, through required projects and an exam.',
  'certinfo.FCC-BE.org': 'freeCodeCamp',
  'certinfo.FCC-BE.exam':
    'Version 9: 5 required projects, then an exam in the freeCodeCamp desktop app, in '
      + 'English; one attempt per week.',
  'certinfo.FCC-BE.price': 'Free',
  'certinfo.SYMF.name': 'Symfony Certification',
  'certinfo.SYMF.attests':
    "Certifies Symfony knowledge, awarded by the framework's creator, at Advanced "
      + 'Developer or Expert Developer level depending on the score.',
  'certinfo.SYMF.org': 'Symfony (Symfony SAS)',
  'certinfo.SYMF.exam':
    'Symfony 6, 7 or 8: 75 questions on 14 topics, 90 min, in English, online with '
      + 'webcam monitoring; passing score not disclosed.',
  'certinfo.SYMF.price': '€250',
  'certinfo.JSA.name': 'Certified Associate JavaScript Programmer',
  'certinfo.JSA.attests':
    'Demonstrates proficiency in object-oriented programming in JavaScript, built-in '
      + 'objects and advanced functions, including asynchronous code.',
  'certinfo.JSA.org': 'JS Institute (OpenEDG)',
  'certinfo.JSA.exam':
    'JSA-41-01: 40 single- and multiple-select questions, 60 min (+ 5 min tutorial), '
      + '70% to pass, via TestNow, OnVUE online or Pearson VUE centers.',
  'certinfo.JSA.price': 'From USD 295',
  'certinfo.JSE.name': 'Certified Entry-Level JavaScript Programmer',
  'certinfo.JSE.attests':
    'Demonstrates understanding of core JavaScript syntax and the ability to design, '
      + 'develop and refactor simple programs.',
  'certinfo.JSE.org': 'JS Institute (OpenEDG)',
  'certinfo.JSE.exam':
    'JSE-40-01: 30 single- and multiple-select questions, 40 min (+ 5 min tutorial), '
      + '70% to pass, online via TestNow.',
  'certinfo.JSE.price': 'From USD 69',
  'certinfo.LFCS.name': 'Linux Foundation Certified System Administrator',
  'certinfo.LFCS.attests':
    'Proves hands-on Linux administration skills: operations deployment, networking, '
      + 'storage, essential commands, users and groups.',
  'certinfo.LFCS.org': 'The Linux Foundation',
  'certinfo.LFCS.exam':
    'Performance-based command-line exam, 17 to 20 tasks, 2 hours, 67% to pass, online '
      + 'and remotely proctored.',
  'certinfo.LFCS.price': 'USD 445 (exam only)',
  'certinfo.LPIC-1.name': 'Linux Professional Institute LPIC-1',
  'certinfo.LPIC-1.attests':
    'Validates the ability to do command-line maintenance, install and configure a '
      + 'Linux computer, and configure basic networking.',
  'certinfo.LPIC-1.org': 'Linux Professional Institute (LPI)',
  'certinfo.LPIC-1.exam':
    'Version 5.0, exams 101-500 and 102-500: 60 questions and 90 min each, 500 out of '
      + '800 to pass, at Pearson VUE centers or online (OnVUE).',
  'certinfo.LPIC-1.price':
    'Varies by country: USD 132 to 200 per exam or local currency pricing; 2 exams required',
  'certinfo.RHCSA.name': 'Red Hat Certified System Administrator',
  'certinfo.RHCSA.attests':
    'Shows the ability to perform core system administration skills required in Red '
      + 'Hat Enterprise Linux environments.',
  'certinfo.RHCSA.org': 'Red Hat',
  'certinfo.RHCSA.exam':
    'EX200: performance-based exam on Red Hat Enterprise Linux 10, at a testing center '
      + 'or remotely.',
  'certinfo.RHCSA.price': 'Not recorded: check with Red Hat',
  'certinfo.PCAP.name': 'Certified Associate Python Programmer',
  'certinfo.PCAP.attests':
    'Demonstrates associate-level Python skills: modules, exceptions, strings, '
      + 'object-oriented programming, files, testing and debugging.',
  'certinfo.PCAP.org': 'Python Institute (OpenEDG)',
  'certinfo.PCAP.exam': 'PCAP-31-04: 42 questions, 65 min, 72% to pass, online via TestNow.',
  'certinfo.PCAP.price': 'From USD 295',
  'certinfo.PCEP.name': 'Certified Entry-Level Python Programmer',
  'certinfo.PCEP.attests':
    'Validates Python fundamentals: syntax, data types, control flow, collections, '
      + 'functions, exceptions and file operations.',
  'certinfo.PCEP.org': 'Python Institute (OpenEDG)',
  'certinfo.PCEP.exam': 'PCEP-30-03: 35 questions, 50 min, 70% to pass, online via TestNow.',
  'certinfo.PCEP.price': 'From USD 69',
  'certinfo.PCPP1.name': 'Certified Professional Python Programmer: Software Development',
  'certinfo.PCPP1.attests':
    'Validates advanced Python programming and the skills to develop, integrate, '
      + 'improve and maintain robust applications.',
  'certinfo.PCPP1.org': 'Python Institute (OpenEDG)',
  'certinfo.PCPP1.exam': 'PCPP1-32-102: 45 questions, 72% to pass, via TestNow.',
  'certinfo.PCPP1.price': 'From USD 295',
  'certinfo.PCPP2.name': 'Certified Professional Python Programmer: Systems Engineering',
  'certinfo.PCPP2.attests':
    'Validates advanced engineering skills to build, optimize, secure, troubleshoot '
      + 'and operate complex Python applications and services.',
  'certinfo.PCPP2.org': 'Python Institute (OpenEDG)',
  'certinfo.PCPP2.exam':
    'PCPP2-32-202 (small market trial): 50 questions, 90 min, 72% to pass, via TestNow.',
  'certinfo.PCPP2.price': 'Not confirmed by the provider',
};

if (typeof module !== 'undefined') {
  module.exports = window.STRINGS_EN;
}
