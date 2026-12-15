'use strict';

/*
 * Maquette « Système » : textes des preuves d'une notion et de la couverture d'une carte,
 * sans DOM. Exporté pour Node par module.exports ; dans la page, fonctions globales du
 * script classique, chargé après model.js et avant section.js.
 */

/* Sous Node, model.js fournit le traducteur que la page charge avant ce script. */
const proofsI18n = typeof module !== 'undefined'
  ? require('./model.js').pageI18n
  : pageI18n;
const proofsDateKey = typeof module !== 'undefined'
  ? require('./model.js').dateKey
  : dateKey;
const proofsIdentifierLabel = typeof module !== 'undefined'
  ? require('./model.js').identifierLabel
  : identifierLabel;
/* Niveau jugé par le banc de chaque rang C, A ou S. */
const BENCH_LEVEL_KEYS = {
  C: 'wheel.bench_level.C',
  A: 'wheel.bench_level.A',
  S: 'wheel.bench_level.S',
};

/**
 * Preuves de la plus récente à la plus ancienne. À date égale, l'étape la plus haute
 * passe d'abord (les preuves arrivent dans l'ordre des étapes) ; sans date, dernière.
 *
 * @param {Object[]} proofs preuves adaptées `{kind, source, date}`, date en jj/mm/aaaa
 * @returns {Object[]} copie triée, vide si `proofs` n'est pas une liste
 */
function orderProofs(proofs) {
  if (!Array.isArray(proofs)) return [];
  return proofs
    .map((proof, index) => ({proof, index}))
    .sort((a, b) => (
      proofsDateKey(b.proof?.date) - proofsDateKey(a.proof?.date) || b.index - a.index
    ))
    .map(item => item.proof);
}

/**
 * Libellé d'une source de preuve dans la langue de la page.
 *
 * @param {string} source mesure, usage, transfert, reprise, diagnostic, projet ou
 *   attestation
 * @returns {string} la source telle quelle si elle est inconnue
 */
function proofSourceLabel(source) {
  const key = `proof.source.${source}`;
  const label = proofsI18n.t(key);
  return label === key ? String(source ?? '') : label;
}

/**
 * Texte de couverture : notions mesurées sur le total, accordé en nombre.
 *
 * coverageText({measured: 3, total: 8}) -> « 3 notions mesurées sur 8 »
 *
 * @param {{measured: number, total: number}} counts comptes entiers
 * @returns {string}
 */
function coverageText({measured, total}) {
  return proofsI18n.tn('coverage.measured', measured, {total});
}

/**
 * Texte de couverture d'une carte : la somme de ses paliers si elle est évaluée,
 * « Non évalué » sinon, jamais un zéro ni un pourcentage.
 *
 * @param {{evaluated?: boolean, coverage?: {tiers: Object[]}|null}} card carte adaptée
 * @returns {string}
 */
function cardCoverageText(card) {
  const tiers = Array.isArray(card?.coverage?.tiers) ? card.coverage.tiers : [];
  const counts = tiers.filter(tier => (
    Number.isFinite(tier?.measured) && Number.isFinite(tier?.total)
  ));
  const total = counts.reduce((sum, tier) => sum + tier.total, 0);
  if (card?.evaluated !== true || total <= 0) {
    return proofsI18n.t('coverage.not_assessed');
  }
  const measured = counts.reduce((sum, tier) => sum + tier.measured, 0);
  return coverageText({measured, total});
}

/** Seuil de mesure pour afficher le rang d'une carte non évaluée. */
function rankAssessmentText(card) {
  const tiers = card.coverage?.tiers;
  if (card.evaluated === true || !Array.isArray(tiers)) return null;
  const beginner = tiers.find(tier => tier?.code === 'beginner');
  if (!beginner || !(beginner.total > 0) || !Number.isFinite(beginner.measured)) return null;
  const rank = card.rank?.value;
  const target = rank
    ? proofsI18n.t('wheel.next_rank.coverage_rank', {rank})
    : proofsI18n.t('wheel.next_rank.coverage_any_rank');
  const needed = Math.ceil(beginner.total / 2);
  return proofsI18n.tn('wheel.next_rank.coverage', needed, {
    target,
    coverage: coverageText(beginner),
  });
}

/**
 * Texte du rang suivant jugé par un banc : le banc à passer, puis s'il est disponible ou
 * les états qu'il manque encore.
 *
 * @param {{rank: string, bench: {ready: boolean, requirements: Object[]}}} next
 * @returns {string}
 */
function benchText(next) {
  const {rank, bench} = next;
  const level = Object.hasOwn(BENCH_LEVEL_KEYS, rank)
    ? proofsI18n.t(BENCH_LEVEL_KEYS[rank])
    : rank;
  const head = proofsI18n.t('wheel.next_rank.bench', {rank, level});
  if (bench.ready) return `${head}. ${proofsI18n.t('wheel.next_rank.bench_ready')}.`;
  const missing = bench.requirements
    .filter(({value, total}) => total === 0 || value < total)
    .map(need => {
      const tier = proofsIdentifierLabel(need.tier);
      if (need.total === 0) return proofsI18n.t('wheel.next_rank.bench_empty', {tier});
      return proofsI18n.t('wheel.next_rank.bench_requirement', {
        tier,
        value: need.value,
        total: need.total,
        state: proofsIdentifierLabel(need.at_least),
      });
    });
  const status = proofsI18n.t('wheel.next_rank.bench_waiting', {
    requirements: missing.join(', '),
  });
  return `${head}. ${status}.`;
}

/**
 * Exigence du rang suivant pour un palier : notions atteintes sur notions exigées.
 *
 * @param {Object} card carte adaptée (`nextRank` : rank, tier, at_least, total, progress,
 *   bench)
 * @param {{name: string}} tier palier de la carte
 * @returns {{rank: string, state: string, value: number, total: number,
 *   bench: boolean}|null} null pour un palier que le rang suivant ne compte pas
 */
function tierRankCount(card, tier) {
  const next = card?.nextRank;
  const need = next?.bench?.requirements?.find(item => item.tier === tier?.name);
  if (need) {
    if (!(need.total > 0)) return null;
    return {
      rank: next.rank,
      state: need.at_least,
      value: need.value,
      total: need.total,
      bench: true,
    };
  }
  const value = next?.progress?.value;
  if (next?.tier !== tier?.name || !Number.isInteger(value) || !(next.total > 0)) {
    return null;
  }
  return {
    rank: next.rank,
    state: next.at_least,
    value,
    total: next.total,
    bench: false,
  };
}

/** Les deux moitiés « Rang D : 6/11 » et « au moins « comprise » » d'un compte. */
function rankCountParts(count) {
  const key = count.bench ? 'section.rank_bench_count' : 'section.rank_count';
  return {
    main: proofsI18n.t(key, {rank: count.rank, value: count.value, total: count.total}),
    state: proofsI18n.t('section.rank_state', {
      state: proofsIdentifierLabel(count.state),
    }),
  };
}

/** Texte « Rang D : 6/11 au moins « comprise » » d'un compte de tierRankCount. */
function rankCountText(count) {
  const {main, state} = rankCountParts(count);
  return `${main} ${state}`;
}

/**
 * Ligne du rang suivant d'un palier : son compte s'il est exigé, sinon « palier non exigé »
 * quand le rang suivant compte d'autres paliers de la carte.
 *
 * @param {Object} card carte adaptée (`nextRank`, `tiers`)
 * @param {{name: string}} tier palier de la carte
 * @returns {{text: string, state: string|null, count: Object|null}|null} null si le rang
 *   suivant ne compte aucun palier (rang E, Nation, carte au dernier rang)
 */
function tierRankLine(card, tier) {
  const count = tierRankCount(card, tier);
  if (count) {
    const {main, state} = rankCountParts(count);
    return {text: main, state, count};
  }
  const counted = Array.isArray(card?.tiers)
    && card.tiers.some(other => tierRankCount(card, other));
  if (!counted) return null;
  const text = proofsI18n.t('section.rank_none', {rank: card.nextRank.rank});
  return {text, state: null, count: null};
}

if (typeof module !== 'undefined') {
  module.exports = {
    tierRankCount,
    rankCountText,
    tierRankLine,
    benchText,
    rankAssessmentText,
    proofSourceLabel,
    coverageText,
    cardCoverageText,
    orderProofs,
  };
}
