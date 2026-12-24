'use strict';

/*
 * Maquette « Système » : niveau 1, la roue des domaines.
 *
 * Chaque carte est un secteur cliquable : son titre à l'intérieur, son rang à
 * l'extérieur, et sur le bord quatre arcs, un par palier, remplis selon ses notions
 * allumées. Au centre, les deux niveaux ouvrent la fenêtre de statut. Le survol ou le
 * focus d'un secteur ouvre son résumé à côté de la roue quand la place existe. Une liste
 * des mêmes liens remplace la roue sur un écran trop petit (wheel.css).
 */

const WHEEL = {
  box: 500,
  sectorInner: 186,
  sectorOuter: 396,
  tierRadius: 408,
  rankRadius: 456,
  nameRadius: 291,
  sectorGap: 1.4,
  tierGap: 1,
  gauges: [168, 176],
  lineHeight: 27,
  sideRoom: 300,
};
const HEXAGON = [-90, -30, 30, 90, 150, 210]
  .map(angle => polar(25, angle).join(','))
  .join(' ');

const NO_DATA = t('common.no_data');

/** true si la section name manque dans data. */
function lacksSection(data, name) {
  return Boolean(data.missingSections?.includes(name));
}

/** Raison qui interdit de compter les notions au seuil threshold, ou null. */
function countGap(data, threshold = data.rankDThreshold) {
  if (lacksSection(data, 'notions')) return t('wheel.gap.notions');
  const order = Array.isArray(data.proofOrder) ? data.proofOrder : [];
  if (lacksSection(data, 'rules') || !order.includes(threshold)) {
    return t('wheel.gap.rules');
  }
  if (hasUnreadableNotion(data)) return t('wheel.gap.unreadable_states');
  return null;
}

/**
 * Condition du prochain rang next : en français celle de l'état, dans une autre langue
 * celle de son rang dans RANK_LADDER ; fausse ou absente si l'état n'en donne pas.
 */
function nextCondition(next) {
  if (pageI18n.language === 'fr' || !next.condition) return next.condition;
  return RANK_LADDER.find(step => step.rank === next.rank)?.condition;
}

/** Condition du prochain rang et, si elle est mesurée, progression vers ce rang. */
function nextRankRequirement(next) {
  const {rank, progress, total} = next;
  if (rank === 'E') return t('wheel.next_rank.first');
  if (Array.isArray(next.bench?.requirements)) {
    return benchText(next);
  }
  const condition = nextCondition(next);
  const measured = isMeasured(progress) && Number.isFinite(progress.value);
  if (measured && total > 0) {
    const values = {rank, value: progress.value, total};
    return condition
      ? t('wheel.next_rank.unlock', {...values, condition})
      : t('wheel.next_rank.counted', values);
  }
  const reason = measured && !progress.reason
    ? t('wheel.next_rank.unknown_total')
    : reasonText(progress);
  const head = condition
    ? t('wheel.next_rank.action', {rank, condition})
    : t('wheel.next_rank.rank', {rank});
  return `${head}. ${t('wheel.next_rank.uncounted', {reason})}.`;
}

/** Indication commune à la roue et à la carte, absente au rang maximal. */
function nextRankText(card) {
  if (isMeasured(card.rank) && card.rank.value === RANK_LADDER.at(-1).rank) return null;
  const assessment = rankAssessmentText(card);
  const next = card.nextRank;
  const requirement = next?.rank
    ? nextRankRequirement(next)
    : t('wheel.next_rank.unavailable');
  return assessment ? `${assessment} ${requirement}` : requirement;
}

/** Texte de couverture d'une carte évaluée, null pour une carte non évaluée. */
function evaluatedCoverage(card) {
  return card.evaluated === true ? cardCoverageText(card) : null;
}

/**
 * Phrase du rang d'une carte : « rang E, observé », « aucun rang », ou « Non évalué »
 * pour une carte non évaluée.
 */
function rankPhrase(card) {
  if (card.evaluated !== true) return cardCoverageText(card);
  const code = rankStatus(card.rank);
  const status = STATUS_LABELS[code];
  if (!isMissing(card.rank)) {
    return t('wheel.rank.value', {rank: card.rank.value, status});
  }
  return code === 'observed' ? t('wheel.rank.none') : t('wheel.rank.missing', {status});
}

/** Arcs des paliers d'un secteur entre start et end : une piste et son remplissage chacun. */
function tierArcs(data, card, start, end) {
  const tiers = cardTiers(card);
  const span = (end - start - WHEEL.tierGap * (tiers.length - 1)) / (tiers.length || 1);
  return tiers.flatMap((tier, index) => {
    const from = start + index * (span + WHEEL.tierGap);
    const progress = tierProgress(data, tier);
    const lit = progress.total ? (progress.lit / progress.total) * span : 0;
    const arc = to => ringPath(WHEEL.tierRadius, WHEEL.tierRadius, from, to);
    return [
      svgEl('path', {class: 'tier-track', d: arc(from + span)}),
      lit > 0 && svgEl('path', {class: 'tier-fill', d: arc(from + lit)}),
    ];
  });
}

/** Titre d'une carte, écrit le long du rayon d'angle middle, retourné à gauche. */
function sectorName(card, middle) {
  const lines = splitName(card.name || card.id);
  const flipped = Math.cos((middle * Math.PI) / 180) < 0;
  const first = -((lines.length - 1) * WHEEL.lineHeight) / 2;
  const turn = `rotate(${middle}) translate(${WHEEL.nameRadius} 0)`
    + (flipped ? ' rotate(180)' : '');
  return svgEl(
    'text',
    {class: 'sector-name', transform: turn},
    lines.map((line, index) => {
      const tspan = svgEl('tspan', {x: 0, y: first + index * WHEEL.lineHeight});
      tspan.textContent = line;
      return tspan;
    }),
  );
}

/** Insigne de rang d'une carte, posé à l'extérieur de la roue à l'angle middle. */
function sectorRank(card, middle) {
  const [x, y] = polar(WHEEL.rankRadius, middle);
  const rank = shownRank(card);
  const letter = svgEl('text', {class: 'rank-letter'});
  letter.textContent = rank ? rank.charAt(0) : '–';
  return svgEl(
    'g',
    {class: 'sector-rank', transform: `translate(${x} ${y})`, 'data-rank': rank || 'none'},
    svgEl('polygon', {points: HEXAGON}),
    letter,
  );
}

/**
 * Secteur cliquable d'une carte.
 *
 * @param {Object} data données de la page
 * @param {Object} card carte de data.cards
 * @param {number} index rang de la carte dans la roue
 * @param {number} count nombre de cartes
 * @returns {SVGAElement} lien vers la section de la carte
 */
function buildSector(data, card, index, count) {
  const span = 360 / count;
  const start = -90 + index * span + WHEEL.sectorGap / 2;
  const end = start + span - WHEEL.sectorGap;
  const middle = (start + end) / 2;
  const link = svgEl(
    'a',
    {
      class: 'sector',
      href: `#/domain/${encodeURIComponent(card.id)}`,
      'aria-label': [card.name, rankPhrase(card), evaluatedCoverage(card)]
        .filter(Boolean)
        .join(', '),
      'data-card': card.id,
      'data-ranked': shownRank(card) ? 'yes' : 'no',
      'data-rank': shownRank(card),
      'data-start': start,
      'data-end': end,
      'data-crowned': isCrowned(data, card) ? 'yes' : null,
    },
    svgEl('path', {
      class: 'sector-shape',
      d: ringPath(WHEEL.sectorInner, WHEEL.sectorOuter, start, end),
    }),
    tierArcs(data, card, start, end),
    sectorName(card, middle),
    sectorRank(card, middle),
  );
  link.style.setProperty('--i', String(index));
  return link;
}

/** Jauges circulaires des deux niveaux vers la cible, autour du centre. */
function levelGauges(data) {
  const levels = data.levels || {};
  const values = [levels.level42, levels.systemLevel];
  return values.flatMap((level, index) => {
    const radius = WHEEL.gauges[index];
    const ratio = isMissing(level) ? 0 : levelRatio(level.value, levels.levelTarget);
    const sweep = Math.min(ratio * 360, 359.9);
    return [
      svgEl('circle', {class: 'gauge-track', r: radius}),
      sweep > 0 && svgEl('path', {
        class: `gauge-fill gauge-${index ? 'system' : 'official'}`,
        d: ringPath(radius, radius, -90, -90 + sweep),
      }),
    ];
  });
}

/** Ligne d'un niveau du centre : libellé, valeur et statut en toutes lettres. */
function hubLevel(label, level, className) {
  const status = levelStatus(level);
  const value = isMissing(level) ? STATUS_LABELS[status] : formatNumber(level.value, 2);
  return el(
    'span',
    {className},
    el('span', {className: 'hub-label', text: label}),
    el('span', {className: 'hub-value', text: value}),
    !isMissing(level) && el('span', {
      className: 'tag',
      text: STATUS_LABELS[status],
      attrs: {'data-status': status},
    }),
  );
}

/**
 * Anneau du centre sur petit écran : les barres de progression des domaines mises bout à
 * bout, une couleur de rang par domaine, sa longueur suivant ses notions acquises. Les
 * domaines maîtrisés viennent d'abord, reliés par le fil rouge de la couronne.
 */
function hubRing(data) {
  const lit = dataCards(data)
    .map(card => ({
      tone: rankTone(shownRank(card)),
      crowned: isCrowned(data, card),
      count: cardTiers(card).reduce((sum, tier) => sum + tierProgress(data, tier).lit, 0),
    }))
    .filter(domain => domain.tone && domain.count)
    .sort((a, b) => b.crowned - a.crowned || b.tone - a.tone);
  const total = lit.reduce((sum, domain) => sum + domain.count, 0);
  let angle = -90;
  const arcs = lit.map(domain => {
    const from = angle;
    angle += (domain.count / total) * 360;
    // Un arc d'un tour entier se confondrait avec son point de départ.
    const to = Math.min(angle, from + 359.9);
    return svgEl('path', {d: ringPath(100, 100, from, to), 'data-tone': String(domain.tone)});
  });
  const mastered = lit.reduce((sum, domain) => sum + (domain.crowned ? domain.count : 0), 0);
  const end = -90 + Math.min((mastered / total) * 360, 359.9);
  const thread = mastered > 0 && ['crown-line', 'crown-pulse'].map(
    name => svgEl('path', {class: name, d: ringPath(108, 108, -90, end)}),
  );
  return svgEl(
    'svg',
    {class: 'hub-ring', viewBox: '-108 -108 216 216', 'aria-hidden': 'true'},
    arcs,
    thread,
  );
}

/** Centre de la roue : les deux niveaux, lien vers la fenêtre de statut. */
function buildHub(data) {
  const levels = data.levels || {};
  return el(
    'a',
    {className: 'hub', attrs: {href: '#/status'}},
    hubRing(data),
    hubLevel(t('wheel.level_42'), levels.level42, 'hub-official'),
    hubLevel(t('wheel.system'), levels.systemLevel, 'hub-system'),
    el(
      'span',
      {className: 'hub-action'},
      el('span', {text: t('wheel.open_status')}),
      icon('chevron'),
    ),
  );
}

/**
 * Ligne du résumé pour un palier : nom, puis la progression vers le rang suivant comme
 * sur la page du domaine (compte et état exigé, ou « palier non exigé ») ; sans rang
 * suivant qui compte des paliers, « n / N ».
 */
function readoutTier(data, card, tier) {
  const name = el('span', {text: tier.label || tier.code});
  if (countGap(data)) return el('li', {className: 'readout-tier'}, name);
  const line = tierRankLine(card, tier);
  if (line && !line.count) {
    return el(
      'li',
      {className: 'readout-tier'},
      name,
      el('span', {className: 'readout-count', text: line.text}),
    );
  }
  const progress = line
    ? {lit: line.count.value, total: line.count.total}
    : tierProgress(data, tier);
  return el(
    'li',
    {className: 'readout-tier'},
    name,
    el('span', {
      className: 'readout-count',
      text: line ? line.text : `${progress.lit} / ${progress.total}`,
    }),
    line?.state && el('span', {className: 'readout-state', text: line.state}),
    bar(progress.total ? progress.lit / progress.total : 0, tierTone(data, tier)),
  );
}

/** Résumé d'une carte, affiché à côté de la roue au survol ou au focus de son secteur. */
function buildReadout(data, card) {
  const next = nextRankText(card);
  const gap = countGap(data);
  const rank = shownRank(card);
  const coverage = evaluatedCoverage(card);
  const frame = systemWindow(
    {
      title: card.name || card.id,
      level: 'p',
      className: 'readout-window',
      tone: rankTone(rank),
    },
    el(
      'p',
      {className: 'readout-rank'},
      rankBadge(rank),
      el('span', {text: capitalizeFirst(rankPhrase(card))}),
    ),
    coverage && el('p', {className: 'readout-coverage', text: coverage}),
    el(
      'ul',
      {className: 'readout-tiers'},
      cardTiers(card).map(tier => readoutTier(data, card, tier)),
    ),
    gap && el('p', {
      className: 'empty',
      text: t('progress.unmeasurable_reason', {reason: gap}),
    }),
    next && el('p', {className: 'readout-next', text: next}),
  );
  chargeWindow(frame, rank);
  return frame;
}

/**
 * Liste des domaines, variante de la roue pour un écran trop petit : du plus haut rang au
 * plus bas, l'ordre des cartes départageant deux rangs égaux.
 */
function buildDomainList(cards) {
  const ladder = RANK_LADDER.map(step => step.rank);
  const best = [...cards].sort(
    (a, b) => ladder.indexOf(shownRank(b)) - ladder.indexOf(shownRank(a)),
  );
  return el('ul', {className: 'domain-list'}, best.map(card => el(
    'li',
    {},
    el(
      'a',
      {className: 'domain-row', attrs: {href: `#/domain/${encodeURIComponent(card.id)}`}},
      rankBadge(shownRank(card)),
      el('span', {className: 'domain-name', text: card.name || card.id}),
      el('span', {className: 'domain-rank', text: rankPhrase(card)}),
    ),
  )));
}

/** Texte de l'infobulle de la légende : l'échelle des rangs et leurs conditions. */
function ladderTip() {
  return RANK_LADDER.map(step => t('wheel.ladder_step', step)).join('\n');
}

/**
 * Affiche la roue des domaines dans root.
 *
 * @param {HTMLElement} root conteneur de la vue
 * @param {Object} data données de la page
 * @param {{intro: boolean, onOrigin: function({x: number, y: number})}} options intro :
 *   joue l'allumage des secteurs ; onOrigin reçoit le centre à l'écran du secteur activé
 */
function renderWheel(root, data, options) {
  const cards = dataCards(data);
  const heading = el('h2', {className: 'visually-hidden', text: t('wheel.heading')});
  if (data.empty === true || !cards.length) {
    const reason = lacksSection(data, 'cards')
      ? t('wheel.cards_section_missing')
      : t('wheel.no_card');
    root.replaceChildren(heading, el('p', {
      className: 'empty wheel-empty',
      text: data.empty === true ? NO_DATA : t('wheel.no_domain', {reason}),
    }));
    return;
  }
  const box = WHEEL.box;
  const svg = svgEl(
    'svg',
    {class: 'wheel-svg', viewBox: `${-box} ${-box} ${2 * box} ${2 * box}`},
    svgEl('g', {'aria-hidden': 'true'}, levelGauges(data)),
    cards.map((card, index) => buildSector(data, card, index, cards.length)),
  );
  const readout = el('aside', {className: 'readout', attrs: {'aria-hidden': 'true'}});
  const wheel = el('div', {className: 'wheel'}, svg, buildHub(data), readout);
  const stage = el(
    'div',
    {className: `wheel-stage${options.intro ? ' is-intro' : ''}`},
    wheel,
    buildDomainList(cards),
  );
  const legend = el(
    'p',
    {className: 'wheel-legend'},
    t('wheel.legend'),
    info(ladderTip()),
  );

  const showReadout = event => {
    const sector = event.target.closest('.sector');
    const card = sector && cards.find(entry => entry.id === sector.dataset.card);
    if (!card || readout.dataset.card === card.id) return;
    readout.dataset.card = card.id;
    readout.replaceChildren(buildReadout(data, card));
  };
  const clearReadout = () => {
    delete readout.dataset.card;
    readout.replaceChildren();
  };
  svg.addEventListener('pointerover', showReadout);
  svg.addEventListener('focusin', showReadout);
  svg.addEventListener('pointerleave', clearReadout);
  svg.addEventListener('focusout', event => {
    if (!svg.contains(event.relatedTarget)) clearReadout();
  });
  svg.addEventListener('click', event => {
    const shape = event.target.closest('.sector')?.querySelector('.sector-shape');
    if (!shape) return;
    const rect = shape.getBoundingClientRect();
    options.onOrigin({x: rect.left + rect.width / 2, y: rect.top + rect.height / 2});
  });
  new ResizeObserver(() => {
    const room = (stage.clientWidth - wheel.clientWidth) / 2;
    stage.classList.toggle('has-side', room >= WHEEL.sideRoom);
  }).observe(stage);

  animateWheel(svg);
  root.replaceChildren(heading, stage, legend);
}
