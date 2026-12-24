'use strict';

/*
 * Maquette « Système » : certifications.
 *
 * Section « Certification(s) » d'un domaine (une carte par certification), bloc « Titres »
 * de la fenêtre de statut (« Obtenues », de la plus proche à la plus lointaine, « Non
 * mesurables ») et carte au premier plan d'une certification : prérequis par palier,
 * dépliables en notions, flèches (ou touches gauche et droite) vers la précédente et la
 * suivante. La couleur suit l'état (CERT_STATES de model.js). La carte s'ouvre sur la vue
 * d'où elle est appelée et vit dans l'adresse : « #/status/<certification> » ou
 * « #/domain/<carte>/cert/<rang> ». Une notion compte à partir de l'état certThreshold (règle
 * « Certification prête » de /professor). Chargé après section.js (notionRow).
 */

const CERT_TIPS = {
  unmeasurable: t('certs.tip.unmeasurable'),
  locked: t('certs.tip.locked'),
  accessible: t('certs.tip.accessible'),
  obtained: t('certs.tip.obtained'),
  crowned: t('certs.tip.crowned'),
};
const CERT_NOTES = {
  obtained: t('certs.note.obtained'),
  crowned: t('certs.note.crowned'),
};
const OBTAINED_TIP = t('certs.obtained_tip');
const DOMAIN_SCOPE_NOTE = t('certs.domain_scope_note');

/** Adresse de la carte au premier plan de la certification id, sur la vue de statut. */
function certHref(id) {
  return `#/status/${encodeURIComponent(id)}`;
}

/**
 * Certifications classées (rankedCertifications) ; si les notions ne se comptent pas,
 * celles non obtenues sont non mesurables, sans avancement.
 */
function certEntries(data) {
  const entries = rankedCertifications(data);
  if (!countGap(data, certThreshold(data))) return entries;
  return entries.map(entry => ({
    ...entry,
    progress: null,
    state: entry.cert.obtained?.value === true ? entry.state : 'unmeasurable',
  }));
}

/** Lien « Ouvrir le domaine » vers la vue de la carte card. */
function domainLink(card) {
  return {
    href: `#/domain/${encodeURIComponent(card.id)}`,
    label: t('certs.open_domain', {name: card.name || card.id}),
  };
}

/** Cartes connues dont la certification couvre des notions, dans l'ordre de certDomains. */
function coveredCards(data, entry) {
  return certDomains(data, entry).map(domain => domain.card).filter(Boolean);
}

/**
 * Contexte de la carte au premier plan sur la vue de statut : toutes les certifications.
 *
 * @param {Object} data données de la page
 * @returns {{entries: Object[], base: string, hrefOf: function(string): string,
 *   links: function(Object): Array<{href: string, label: string}>}} base : adresse de
 *   la vue sans carte ; links : liens de sortie affichés dans la carte
 */
function statusCertContext(data) {
  return {
    entries: certEntries(data),
    base: '#/status',
    hrefOf: certHref,
    links: entry => {
      const cards = coveredCards(data, entry);
      return (cards.length ? cards : [entry.card]).map(domainLink);
    },
  };
}

/** Contexte de la carte au premier plan sur la vue du domaine card : ses certifications. */
function sectionCertContext(data, card) {
  const base = `#/domain/${encodeURIComponent(card.id)}`;
  return {
    entries: certEntries(data).filter(entry => entry.card === card),
    base,
    hrefOf: id => `${base}/cert/${id.slice(card.id.length + 1)}`,
    links: entry => [
      {href: certHref(entry.id), label: t('certs.see_in_titles')},
      ...coveredCards(data, entry).filter(other => other.id !== card.id).map(domainLink),
    ],
  };
}

/** État d'une certification en toutes lettres, avec sa date d'obtention si elle l'est. */
function certStateText(entry) {
  const {obtained, obtainedOn: date} = entry.cert;
  const state = CERT_STATES[entry.state].label;
  if (obtained?.value !== true) return capitalizeFirst(state);
  return capitalizeFirst(date
    ? t('certs.obtained_on', {state, date})
    : t('certs.obtained_undated', {state}));
}

/** Ligne d'état d'une certification : état, précision de couleur, explication. */
function certStateLine(data, entry) {
  const note = CERT_NOTES[entry.state];
  const gap = entry.state === 'unmeasurable' && countGap(data, certThreshold(data));
  return el(
    'p',
    {className: 'cert-state'},
    el('span', {text: certStateText(entry)}),
    note && el('span', {className: 'cert-note', text: note}),
    info(gap ? t('certs.access_unmeasurable', {reason: gap}) : CERT_TIPS[entry.state]),
  );
}

/** Texte « n / N notions au moins « seuil » » d'un avancement, domaine précisé. */
function litText(data, progress) {
  const {lit, total, scope} = progress;
  return tn(scope === 'domain' ? 'certs.lit_domain' : 'certs.lit', total, {
    lit,
    threshold: identifierLabel(certThreshold(data)),
  });
}

/** Jauge et compte de l'avancement d'une certification, ou le texte qui dit qu'il manque. */
function certGauge(data, entry) {
  const {progress} = entry;
  if (!progress) {
    const reason = countGap(data, certThreshold(data)) || t('certs.untracked_domain');
    const text = t('progress.unmeasurable_reason', {reason});
    return el('p', {className: 'empty', text});
  }
  return el(
    'div',
    {className: 'cert-gauge'},
    el('p', {text: litText(data, progress)}),
    bar(progress.ratio, CERT_STATES[entry.state].tone),
  );
}

/** Carte d'une certification dans la section de son domaine ; href ouvre ses prérequis. */
function certCard(data, entry, href, order) {
  const {cert} = entry;
  const ids = Array.isArray(cert.notions) ? cert.notions : [];
  const titles = ids.map(id => data.notions?.[id]?.label).filter(Boolean).map(shortLabel);
  return systemWindow(
    {
      title: cert.label,
      level: 'h4',
      className: 'cert-window',
      order,
      tone: CERT_STATES[entry.state].tone,
    },
    certStateLine(data, entry),
    entry.state === 'accessible' && cert.conditions && el('p', {
      className: 'cert-conditions',
      text: t('certs.conditions', {conditions: cert.conditions}),
    }),
    entry.state === 'accessible' && titles.length > 0 && el('p', {
      className: 'cert-conditions',
      text: t('certs.covered_notions', {titles: titles.join(', ')}),
    }),
    certGauge(data, entry),
    el(
      'p',
      {className: 'cert-links'},
      el('a', {className: 'button', attrs: {href}}, t('certs.prerequisites')),
      cert.detail && info(cert.detail),
    ),
  );
}

/**
 * Raison pour laquelle la liste des certifications de card est illisible, ou null :
 * has_certifications faux, sinon le code de raison porté par le prochain rang.
 */
function unreadableCertList(card) {
  if (card.has_certifications === false) {
    return t('certs.no_column');
  }
  const progress = card.nextRank?.progress;
  const unreadable = progress?.reason_code === 'certification_list_unreadable';
  return unreadable ? reasonText(progress) : null;
}

/** Section « Certification(s) » d'une carte, ou la note qui dit qu'elle n'en a aucune. */
function certificationSection(data, card) {
  const context = sectionCertContext(data, card);
  if (!context.entries.length) {
    const reason = unreadableCertList(card);
    const text = reason
      ? t('certs.list_unmeasurable', {reason})
      : t('certs.none');
    return el('p', {className: 'section-certs', text});
  }
  return el(
    'section',
    {className: 'section-certs'},
    el('h3', {
      className: 'group-title',
      text: tn('certs.section_title', context.entries.length),
    }),
    el(
      'div',
      {className: 'cert-cards'},
      context.entries.map((entry, index) => (
        certCard(data, entry, context.hrefOf(entry.id), index)
      )),
    ),
  );
}

/** Cellule cliquable d'une certification dans le bloc « Titres ». */
function certCell(entry) {
  const tone = CERT_STATES[entry.state].tone;
  return el(
    'li',
    {},
    el(
      'a',
      {className: 'cert', attrs: {href: certHref(entry.id), 'data-tone': tone || null}},
      el('span', {className: 'cert-name', text: entry.cert.label}),
      el('span', {className: 'cert-card', text: entry.card.name || entry.card.id}),
      el('span', {className: 'cert-label', text: certStateText(entry)}),
      CERT_NOTES[entry.state] && el('span', {
        className: 'cert-card',
        text: capitalizeFirst(CERT_NOTES[entry.state]),
      }),
      entry.progress && bar(entry.progress.ratio, tone),
    ),
  );
}

/** Bloc « Titres » : obtenues, puis classées par avancement, puis « Non mesurables ». */
function titlesWindow(data) {
  const entries = certEntries(data);
  const gap = countGap(data, certThreshold(data));
  let none = t('certs.none_on_cards');
  if (lacksSection(data, 'cards')) none = t('certs.cards_missing');
  if (data.empty === true) none = NO_DATA;
  const obtained = entries.filter(entry => entry.cert.obtained?.value === true);
  const open = entries.filter(entry => !obtained.includes(entry));
  const group = (title, tip, list) => list.length > 0 && el(
    'div',
    {className: 'cert-group'},
    el('h3', {className: 'group-title'}, title, info(tip)),
    el('ul', {className: 'certs'}, list.map(certCell)),
  );
  return systemWindow(
    {title: t('certs.titles'), className: 'titles-window', order: 4},
    entries.length && data.empty !== true
      ? [
        group(t('certs.group.obtained'), OBTAINED_TIP, obtained),
        group(
          t('certs.group.ranked'),
          t('certs.group.ranked_tip', {
            threshold: identifierLabel(certThreshold(data)),
          }),
          open.filter(entry => entry.progress),
        ),
        group(
          t('certs.group.unmeasurable'),
          gap
            ? t('certs.group.unranked_reason', {reason: gap})
            : t('certs.group.unranked_untracked'),
          open.filter(entry => !entry.progress),
        ),
      ]
      : el('p', {className: 'empty', text: none}),
  );
}

/** Fiche d'une certification (certInfo), ou le texte qui dit qu'elle manque. */
function certInfoBlock(code) {
  const sheet = certInfo(code);
  if (!sheet) {
    return el('p', {className: 'cert-info empty', text: t('certs.info.missing')});
  }
  const fields = [
    ['attests', 'certs.info.attests'],
    ['org', 'certs.info.org'],
    ['exam', 'certs.info.exam'],
    ['price', 'certs.info.price'],
  ];
  return el(
    'div',
    {className: 'cert-info'},
    el('p', {className: 'cert-info-name', text: sheet.name}),
    el('dl', {}, fields.map(([field, label]) => el(
      'div',
      {},
      el('dt', {text: t(label)}),
      el('dd', {text: sheet[field]}),
    ))),
  );
}

/**
 * Notions d'une carte rangées par palier, paliers vides omis ; celles hors de tout palier
 * forment le dernier groupe.
 *
 * @param {Object|null} card carte d'origine des notions, null si inconnue
 * @param {string[]} ids notions de la certification venant de cette carte
 * @returns {Array<{label: string, notions: string[]}>} un groupe par palier
 */
function certTiers(card, ids) {
  const groups = cardTiers(card).map(tier => ({
    label: tier.label || tier.code,
    notions: tierNotions(tier).filter(id => ids.includes(id)),
  }));
  const placed = groups.flatMap(group => group.notions);
  groups.push({
    label: t('certs.no_tier'),
    notions: ids.filter(id => !placed.includes(id)),
  });
  return groups.filter(group => group.notions.length);
}

/** En-tête d'un palier de prérequis : nom, « n / N » au seuil des certifications, jauge. */
function certTierHead(data, group) {
  const progress = thresholdProgress(data, group.notions, certThreshold(data));
  return [
    el('span', {text: group.label}),
    el('span', {className: 'readout-count', text: `${progress.lit} / ${progress.total}`}),
    bar(progress.total ? progress.lit / progress.total : 0, tierTone(data, group)),
  ];
}

/** Palier de prérequis dépliable : avancement en tête, notions exigées au dépliage. */
function certTierDetails(data, group) {
  return el(
    'details',
    {className: 'cert-tier', attrs: {name: 'cert-tier'}},
    el('summary', {}, icon('chevron'), certTierHead(data, group)),
    el('ul', {className: 'notions'}, group.notions.map(id => notionRow(data, id))),
  );
}

/** Prérequis venant d'une carte : son nom, son compte au seuil, ses paliers. */
function certDomain(data, {card, notions}) {
  const {lit, total} = thresholdProgress(data, notions, certThreshold(data));
  const name = card ? card.name || card.id : t('certs.other_domains');
  return el(
    'div',
    {className: 'cert-tiers'},
    el(
      'h5',
      {className: 'cert-domain'},
      el('span', {text: name}),
      el('span', {className: 'readout-count', text: `${lit} / ${total}`}),
    ),
    certTiers(card, notions).map(group => certTierDetails(data, group)),
  );
}

/** Prérequis d'une certification et leur avancement, selon ce que les données mesurent. */
function certPrerequisites(data, entry) {
  const {progress, card} = entry;
  if (!progress) return certGauge(data, entry);
  if (progress.scope === 'certification') {
    return [
      certGauge(data, entry),
      ...certDomains(data, entry).map(domain => certDomain(data, domain)),
    ];
  }
  return [
    el('p', {className: 'cert-conditions', text: DOMAIN_SCOPE_NOTE}),
    el(
      'ul',
      {className: 'readout-tiers'},
      cardTiers(card).map(tier => el(
        'li',
        {className: 'readout-tier'},
        certTierHead(data, {label: tier.label || tier.code, notions: tierNotions(tier)}),
      )),
    ),
  ];
}

/** Flèche nav (« prev » ou « next ») vers target, ou sa forme inactive en bout de liste. */
function certArrow(context, target, nav) {
  const className = `button cert-arrow${nav === 'prev' ? ' is-flipped' : ''}`;
  if (!target) {
    return el('span', {className, attrs: {'aria-disabled': 'true'}}, icon('chevron'));
  }
  const key = nav === 'prev' ? 'certs.previous' : 'certs.next';
  return el(
    'a',
    {
      className,
      attrs: {
        href: context.hrefOf(target.id),
        'aria-label': t(key, {name: target.cert.label}),
        'data-nav': nav,
      },
    },
    icon('chevron'),
  );
}

/** Contenu de la carte au premier plan pour l'entrée de rang index de context.entries. */
function certDialogBody(data, context, index) {
  const {entries} = context;
  const entry = entries[index];
  return systemWindow(
    {
      title: entry.cert.label,
      level: 'h3',
      className: 'cert-dialog-window',
      tone: CERT_STATES[entry.state].tone,
    },
    certStateLine(data, entry),
    certInfoBlock(entry.cert.code),
    el('h4', {className: 'group-title', text: t('certs.prerequisites')}),
    certPrerequisites(data, entry),
    el(
      'p',
      {className: 'cert-links'},
      context.links(entry).map(({href, label}) => el(
        'a',
        {className: 'button', attrs: {href}},
        el('span', {text: label}),
        icon('chevron'),
      )),
      entry.cert.detail && info(entry.cert.detail),
    ),
    el(
      'nav',
      {className: 'cert-nav', attrs: {'aria-label': t('certs.nav_label')}},
      certArrow(context, entries[index - 1], 'prev'),
      el('span', {text: `${index + 1} / ${entries.length}`}),
      certArrow(context, entries[index + 1], 'next'),
      el(
        'a',
        {className: 'button', attrs: {href: context.base, 'data-nav': 'close'}},
        icon('close'),
        t('certs.close'),
      ),
    ),
  );
}

/**
 * Ouvre, met à jour ou ferme la carte au premier plan selon l'adresse.
 *
 * @param {HTMLElement} root conteneur de la vue, qui porte la carte (certDialog)
 * @param {Object} data données de la page
 * @param {Object} context résultat de statusCertContext ou de sectionCertContext
 * @param {string|undefined} id identifiant de certification de la route, absent ou
 *   inconnu pour fermer
 */
function syncCertDialog(root, data, context, id) {
  const dialog = root.querySelector('.cert-dialog');
  const index = context.entries.findIndex(entry => entry.id === id);
  if (!dialog) return;
  dialog.dataset.base = context.base;
  if (index < 0) {
    if (dialog.open) dialog.close();
    return;
  }
  const used = document.activeElement?.dataset?.nav;
  dialog.setAttribute('aria-label', context.entries[index].cert.label);
  dialog.replaceChildren(certDialogBody(data, context, index));
  if (!dialog.open) dialog.showModal();
  const target = dialog.querySelector(`[data-nav="${used}"]`)
    || dialog.querySelector('[data-nav="close"]');
  target.focus();
  dialog.scrollTop = 0;
}

/** Carte au premier plan, vide : Échap et un clic sur le fond rendent la vue seule. */
function certDialog() {
  const dialog = el('dialog', {className: 'cert-dialog'});
  const leave = () => {
    if (parseRoute(location.hash).cert) location.hash = dialog.dataset.base;
  };
  dialog.addEventListener('close', leave);
  dialog.addEventListener('click', event => {
    if (event.target === dialog) leave();
  });
  dialog.addEventListener('keydown', event => {
    const nav = {ArrowLeft: 'prev', ArrowRight: 'next'}[event.key];
    if (nav) dialog.querySelector(`[data-nav="${nav}"]`)?.click();
  });
  return dialog;
}
