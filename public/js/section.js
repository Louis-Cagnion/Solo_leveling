'use strict';

/*
 * Maquette « Système » : niveau 2 (un domaine et ses quatre paliers) et niveau 3 (le
 * détail des notions d'un palier).
 *
 * Niveau 2 : chaque notion est un signe d'état, à la couleur de rareté de son état,
 * suivi de son titre seul ; le libellé complet et l'état s'ouvrent au survol.
 * Niveau 3 : tableau du libellé complet, de l'état, des preuves détenues, de l'objectif
 * et de la dernière pratique. Un palier prend le ton de l'état le plus bas de ses
 * notions (tierTone). Les définitions des infobulles viennent de la méthode de
 * /professor (tableau des états, « Classe d'une notion »). Les certifications du domaine
 * sont dans certs.js.
 */

const STATE_PROOFS = {
  'découverte': t('section.proof.discovered'),
  'en cours': t('section.proof.in_progress'),
  'comprise': t('section.proof.understood'),
  'appliquée': t('section.proof.applied'),
  'retenue': t('section.proof.retained'),
  'transférée': t('section.proof.transferred'),
  'transcendée': t('section.proof.transcended'),
  'non rencontrée': t('section.proof.unmet'),
};
const PROOF_KINDS = {
  comprise: t('proof.kind.comprise'),
  appliquee: t('proof.kind.appliquee'),
  retenue: t('proof.kind.retenue'),
  transfert: t('proof.kind.transfert'),
  transcendee: t('proof.kind.transcendee'),
};
const PROOFS_TIP = t('section.proofs_tip');
const PRACTICE_TIP = t('section.practice_tip');

/**
 * État d'une notion, identifiant à afficher par identifierLabel ; « non rencontrée » si
 * la notion manque.
 */
function notionState(notion) {
  return shownState(notion) || 'non rencontrée';
}

/** Infobulle de l'état state et de la preuve qu'il demande. */
function proofText(state) {
  return t('section.state_proof', {
    state: identifierLabel(state),
    proof: STATE_PROOFS[state],
  });
}

/** Signe d'état de l'état state : forme de son rendu, couleur de son niveau de rareté. */
function glyphOf(data, state) {
  return stateGlyph(stateGroup(data, state), stateLevel(data, state));
}

/** Légende des états, du plus rare au plus commun : signe, nom et preuve en infobulle. */
function stateLegend(data) {
  const order = Array.isArray(data.proofOrder) ? data.proofOrder : [];
  const others = (Array.isArray(data.states) ? data.states : [])
    .map(entry => entry?.label)
    .filter(label => typeof label === 'string' && !order.includes(label));
  return el(
    'ul',
    {className: 'state-legend', attrs: {'aria-label': t('section.state_legend')}},
    [...order].reverse().concat(others).map(state => el(
      'li',
      {},
      glyphOf(data, state),
      el('span', {text: capitalizeFirst(identifierLabel(state))}),
      STATE_PROOFS[state] && info(proofText(state)),
    )),
  );
}

/** Ligne d'une notion au niveau 2 : signe d'état et titre seul, détail en infobulle. */
function notionRow(data, id) {
  const notion = data.notions?.[id];
  const label = notion?.label || id;
  const state = notionState(notion);
  const group = stateGroup(data, state);
  const shown = identifierLabel(state);
  const tip = t('section.notion_tip', {label: label.replace(/`/g, ''), state: shown});
  return el(
    'li',
    {
      className: 'notion',
      attrs: {
        'data-group': group,
        'data-tip': frenchSpacing(tip),
      },
    },
    stateGlyph(group, stateLevel(data, state)),
    el('span', {className: 'notion-title', text: shortLabel(label)}),
    el('span', {className: 'visually-hidden', text: `, ${shown}`}),
  );
}

/** Contenu du compteur de rang d'un palier : le compte, puis l'état exigé sur sa ligne. */
function rankLineNodes(line) {
  return [
    el('span', {text: line.text}),
    line.state && el('span', {className: 'tier-state', text: line.state}),
  ];
}

/** Bouton précédent ou suivant du pager d'un palier, nommé par label. */
function pagerButton(direction, label) {
  return el(
    'button',
    {
      className: `button pager-button is-${direction}`,
      attrs: {type: 'button', 'aria-label': label},
    },
    icon('chevron'),
  );
}

/** Compte « 10/17 » des notions affichées d'un palier, lu en toutes lettres aux lecteurs. */
function pageCount(shown, total) {
  const values = {shown, total};
  return el(
    'span',
    {className: 'pager-count'},
    el('span', {text: t('section.page_shown', values), attrs: {'aria-hidden': 'true'}}),
    el('span', {className: 'visually-hidden', text: t('section.page_shown_label', values)}),
  );
}

/**
 * Notions d'un palier du niveau 2, en pages (cf. paginate) avec leur pager quand il y
 * en a plusieurs, suivies du compte des notions affichées. Les pages partagent une même
 * cellule, celle de la plus haute, pour que la page ne bouge pas quand on tourne ; seule
 * la page courante se lit.
 */
function notionPages(data, ids, tier) {
  const pages = paginate(displayOrder(data, ids));
  const lists = pages.map(
    page => el('ul', {className: 'notions'}, page.map(id => notionRow(data, id))),
  );
  if (lists.length === 1) {
    const footer = el('div', {className: 'tier-pager'}, pageCount(ids.length, ids.length));
    return el('div', {className: 'tier-body'}, lists[0], footer);
  }
  const status = el('span', {attrs: {'aria-live': 'polite'}});
  const previous = pagerButton('prev', t('section.page_prev'));
  const next = pagerButton('next', t('section.page_next'));
  let current = 0;
  const show = index => {
    current = index;
    lists.forEach((list, position) => {
      list.classList.toggle('is-current', position === current);
      list.inert = position !== current;
    });
    const shown = pages.slice(0, current + 1).flat().length;
    status.replaceChildren(pageCount(shown, ids.length));
    previous.disabled = current === 0;
    next.disabled = current === lists.length - 1;
    if (document.activeElement?.disabled) (previous.disabled ? next : previous).focus();
  };
  previous.addEventListener('click', () => show(current - 1));
  next.addEventListener('click', () => show(current + 1));
  show(0);
  return el(
    'div',
    {className: 'tier-body'},
    el('div', {className: 'tier-pages'}, lists),
    el(
      'nav',
      {
        className: 'tier-pager',
        attrs: {'aria-label': t('section.pager', {tier: tier.label || tier.code})},
      },
      previous,
      status,
      next,
    ),
  );
}

/** Fenêtre d'un palier au niveau 2 : progression, lien vers le détail, notions. */
function tierWindow(data, card, tier, order) {
  const ids = tierNotions(tier);
  const unknown = lacksSection(data, 'notions');
  const tone = tierTone(data, tier);
  const href = `#/domain/${encodeURIComponent(card.id)}/${encodeURIComponent(tier.code)}`;
  const gap = countGap(data);
  const line = tierRankLine(card, tier);
  const counted = line?.count;
  const open = el(
    'a',
    {className: 'tier-open', attrs: {href}},
    line && el(
      'span',
      {className: counted ? 'tier-count' : 'tier-count is-none'},
      gap && counted ? t('progress.unmeasurable') : rankLineNodes(line),
    ),
    el(
      'span',
      {className: 'tier-more'},
      el('span', {text: t('section.detail')}),
      icon('chevron'),
    ),
    counted && !gap && bar(counted.value / counted.total, tone),
  );
  let body = el('p', {className: 'empty', text: t('section.empty_tier')});
  if (unknown) {
    body = el('p', {className: 'empty', text: t('section.notions_unavailable')});
  } else if (ids.length) {
    body = notionPages(data, ids, tier);
  }
  const win = systemWindow(
    {title: tier.label || tier.code, level: 'h3', className: 'tier-window', order, tone},
    ids.length && !unknown ? open : null,
    body,
  );
  win.dataset.tier = tier.code;
  return win;
}

/** Phrase du prochain rang d'une carte, si elle existe. */
function nextRankLine(card) {
  const text = nextRankText(card);
  return text ? el('p', {className: 'section-next', text}) : null;
}

/** Rang que débloque le banc de chaque niveau. */
const BENCH_RANKS = {'intermédiaire': 'C', 'avancé': 'A', 'transcendée': 'S'};

/** Durée en minutes écrite « 55 min », « 1 h 30 » ou « 5 h ». */
function benchTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return `${rest} min`;
  return rest ? `${hours} h ${rest}` : `${hours} h`;
}

/** Une ligne repliée par banc passé, son détail par exercice à déplier. */
function benchReports(card) {
  return (card.benchReports ?? []).map(bench => {
    const english = document.documentElement.lang === 'en';
    const [year, month, day] = bench.date.split('-');
    const summary = t('section.bench_summary', {
      rank: BENCH_RANKS[bench.level],
      first: bench.exercises.filter(item => item.attempts === 1).length,
      total: bench.exercises.length,
      time: benchTime(bench.exercises.reduce((sum, item) => sum + item.minutes, 0)),
    });
    const rows = bench.exercises.map(item => {
      // Un essai raté par ligne, séparés par un point-virgule dans les données.
      const reason = english ? item.reason_en : item.reason;
      return el(
        'li',
        {},
        el('span', {text: english ? item.name_en : item.name}),
        el('span', {
          className: 'bench-tries',
          text: t('section.bench_attempt', {
            count: item.attempts,
            time: benchTime(item.minutes),
          }),
        }),
        (reason?.split(/\s*;\s*/) ?? []).map(line => (
          el('span', {className: 'bench-reason', text: line})
        )),
      );
    });
    const report = el(
      'details',
      {
        className: 'window bench',
        attrs: {'data-tone': String(rankTone(BENCH_RANKS[bench.level]))},
      },
      el('summary', {text: summary}),
      el('p', {
        className: 'bench-date',
        text: t('section.bench_date', {date: `${day}/${month}/${year}`}),
      }),
      el('ul', {}, rows),
    );
    // Même son que les autres cartes, à l'ouverture et à la fermeture.
    report.addEventListener('toggle', () => playSound(report.open ? 'open' : 'close'));
    return report;
  });
}

/** Titre « Bancs » et ses relevés, rien pour un domaine sans banc passé. */
function benchSection(card) {
  const reports = benchReports(card);
  if (!reports.length) return null;
  return el(
    'section',
    {},
    el('h3', {
      className: 'group-title',
      text: t('section.benches_title'),
    }),
    el('div', {className: 'benches'}, reports),
  );
}

/**
 * Affiche le niveau 2 : le domaine card et ses paliers.
 *
 * @param {HTMLElement} root conteneur de la vue
 * @param {Object} data données de la page
 * @param {Object} card carte de data.cards
 * @param {{x: number, y: number}|null} origin centre à l'écran du secteur d'où la vue
 *   s'ouvre, null pour une ouverture sans roue
 * @param {string} [certId] certification dont la carte s'ouvre au premier plan ; un
 *   domaine déjà affiché ne met à jour que cette carte
 */
function renderSection(root, data, card, origin, certId) {
  const context = sectionCertContext(data, card);
  if (root.querySelector('.section-view')?.dataset.card === card.id) {
    syncCertDialog(root, data, context, certId);
    return;
  }
  const rank = shownRank(card);
  const coverage = evaluatedCoverage(card);
  const rankText = rank ? t('section.rank', {rank}) : t('section.no_rank');
  const tiers = cardTiers(card);
  const badge = rankBadge(rank);
  if (isCrowned(data, card)) crownBadge(badge);
  const head = el(
    'header',
    {className: 'section-head'},
    badge,
    el(
      'div',
      {className: 'section-titles'},
      el('h2', {className: 'section-name', text: card.name || card.id}),
      el(
        'p',
        {className: 'section-rank'},
        el('span', {text: coverage ? rankText : cardCoverageText(card)}),
        coverage && statusTag(card.rank, rankStatus(card.rank)),
      ),
      coverage && el('p', {className: 'section-coverage', text: coverage}),
    ),
  );
  const body = tiers.length
    ? el('div', {className: 'tiers'}, tiers.map((tier, index) => (
      tierWindow(data, card, tier, index)
    )))
    : el('p', {className: 'empty', text: t('section.no_tier')});
  const view = el(
    'div',
    {className: `section-view${origin ? ' from-sector' : ''}`},
    backLink('#/', t('section.back_to_wheel')),
    head,
    benchSection(card),
    nextRankLine(card),
    el('h3', {className: 'group-title', text: t('section.notions_title')}),
    tiers.length && !['notions', 'rules'].some(name => lacksSection(data, name))
      ? stateLegend(data)
      : null,
    body,
    certificationSection(data, card),
    certDialog(),
  );
  view.dataset.card = card.id;
  root.replaceChildren(view);
  syncCertDialog(root, data, context, certId);
  if (origin) {
    const box = view.getBoundingClientRect();
    view.style.setProperty('--ox', `${Math.round(origin.x - box.left)}px`);
    view.style.setProperty('--oy', `${Math.round(origin.y - box.top)}px`);
  }
}

/** Cellule d'état du niveau 3 : signe, état en toutes lettres et sa preuve en infobulle. */
function stateCell(data, notion) {
  const state = notionState(notion);
  const proof = STATE_PROOFS[state];
  return el(
    'td',
    {},
    el(
      'span',
      {className: 'state', attrs: proof ? tipAttrs(proofText(state)) : {}},
      glyphOf(data, state),
      el('span', {text: identifierLabel(state)}),
    ),
  );
}

/** Nom d'une preuve ; une preuve inconnue garde son identifiant. */
function proofKindLabel(kind) {
  return Object.hasOwn(PROOF_KINDS, kind) ? PROOF_KINDS[kind] : String(kind ?? '');
}

/** Cellule des preuves du niveau 3 : la plus récente en titre du repli des autres. */
function proofsCell(notion) {
  const [latest, ...older] = orderProofs(notion?.proofs);
  if (!latest) {
    return el('td', {className: 'proof-none', text: t('section.no_proof')});
  }
  const parts = proof => [
    el('span', {className: 'proof-kind', text: proofKindLabel(proof.kind)}),
    el('span', {
      className: 'proof-detail',
      text: [proofSourceLabel(proof.source), proof.date].filter(Boolean).join(', '),
    }),
  ];
  const line = proof => el('li', {}, ...parts(proof));
  if (!older.length) {
    return el('td', {}, el('ul', {className: 'proofs'}, line(latest)));
  }
  return el('td', {}, el(
    'details',
    {className: 'proofs-older'},
    el('summary', {}, ...parts(latest)),
    el('ul', {className: 'proofs'}, older.map(line)),
  ));
}

/** Ligne du tableau du niveau 3 pour la notion id. */
function notionDetailRow(data, id) {
  const notion = data.notions?.[id];
  const state = notionState(notion);
  return el(
    'tr',
    {
      attrs: {
        'data-group': stateGroup(data, state),
        'data-tone': stateLevel(data, state) || null,
      },
    },
    el('th', {attrs: {scope: 'row'}}, richText(notion?.label || id)),
    stateCell(data, notion),
    proofsCell(notion),
    el('td', {text: notion?.lastPractice || t('section.never')}),
  );
}

/** Preuves d'une notion dans la liste du téléphone : la plus récente, puis les autres. */
function proofTerms(notion) {
  const [latest, ...older] = orderProofs(notion?.proofs);
  if (!latest) return el('p', {className: 'proof-none', text: t('section.no_proof')});
  const text = proof => [
    proofKindLabel(proof.kind),
    proofSourceLabel(proof.source),
    proof.date,
  ].filter(Boolean).join(', ');
  return el(
    'dl',
    {},
    el('dt', {text: t('section.proof_main')}),
    el('dd', {text: text(latest)}),
    older.length > 0 && el('dt', {text: t('section.proof_others')}),
    older.map(proof => el('dd', {text: text(proof)})),
  );
}

/** Ligne à déplier d'une notion, qui remplace la ligne du tableau sur petit écran. */
function notionDetailItem(data, id) {
  const notion = data.notions?.[id];
  const state = notionState(notion);
  const seen = notion?.lastPractice
    ? t('section.seen_on', {date: notion.lastPractice})
    : t('section.never');
  return el(
    'li',
    {attrs: {'data-tone': stateLevel(data, state) || null}},
    el(
      'details',
      {},
      el(
        'summary',
        {},
        glyphOf(data, state),
        el(
          'span',
          {className: 'notion-line'},
          el('strong', {}, richText(notion?.label || id)),
          el(
            'span',
            {className: 'notion-meta'},
            el('em', {text: identifierLabel(state)}),
            el('span', {text: ` · ${seen}`}),
          ),
        ),
        icon('chevron'),
      ),
      proofTerms(notion),
    ),
  );
}

/**
 * Affiche le niveau 3 : le détail des notions du palier tier de la carte card.
 *
 * @param {HTMLElement} root conteneur de la vue
 * @param {Object} data données de la page
 * @param {Object} card carte de data.cards
 * @param {Object} tier palier de la carte
 */
function renderTier(root, data, card, tier) {
  const line = tierRankLine(card, tier);
  const counted = line?.count;
  const ids = tierNotions(tier);
  const tone = tierTone(data, tier);
  const name = card.name || card.id;
  const gap = countGap(data);
  const unknown = lacksSection(data, 'notions');
  let content = ids.length ? null : t('section.empty_tier');
  if (unknown) content = t('section.notions_unavailable');
  const column = (label, tip) => el('th', {attrs: {scope: 'col'}}, label, tip && info(tip));
  const table = el(
    'table',
    {className: 'notion-table'},
    el('thead', {}, el(
      'tr',
      {},
      column(t('section.column.notion')),
      column(t('section.column.state')),
      column(t('section.column.proofs'), PROOFS_TIP),
      column(t('section.column.last_practice'), PRACTICE_TIP),
    )),
    el('tbody', {}, ids.map(id => notionDetailRow(data, id))),
  );
  root.replaceChildren(el(
    'div',
    {className: 'tier-view'},
    backLink(`#/domain/${encodeURIComponent(card.id)}`, t('section.back_to', {name})),
    el(
      'header',
      {className: 'tier-head'},
      el('h2', {
        className: 'section-name',
        text: t('section.tier_heading', {name, tier: tier.label || tier.code}),
      }),
      line && el(
        'p',
        {className: counted ? 'tier-count' : 'tier-count is-none'},
        gap && counted
          ? t('progress.unmeasurable_reason', {reason: gap})
          : rankLineNodes(line),
      ),
      counted && !gap && bar(counted.value / counted.total, tone),
      el('p', {className: 'tier-order', text: t('section.tier_order')}),
    ),
    systemWindow(
      {title: t('section.tier_notions'), level: 'h3', className: 'table-window', tone},
      content ? el('p', {className: 'empty', text: content}) : [
        table,
        el('ul', {className: 'notion-list'}, ids.map(id => notionDetailItem(data, id))),
      ],
    ),
  ));
}
