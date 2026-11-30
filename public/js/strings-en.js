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
};

if (typeof module !== 'undefined') {
  module.exports = window.STRINGS_EN;
}
