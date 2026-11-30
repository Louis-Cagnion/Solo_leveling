'use strict';

/*
 * Maquette « Système » : événements débloqués entre deux visites, calculs purs sans DOM.
 *
 * snapshotOf réduit les données de la page à l'état mesurable d'une visite (niveaux, rangs,
 * paliers, états atteints, certifications, titres) ; detectEvents compare deux états et
 * liste ce qui a progressé. Une valeur qui baisse ou disparaît n'est jamais annoncée.
 * Chaque événement porte sa famille, la clé et les paramètres de son texte (traduit à
 * l'affichage par eventText), un ton de rareté et l'adresse où le voir. Chargé après
 * model.js ; exporté pour Node par module.exports.
 */

const SNAPSHOT_VERSION = 1;
/* Familles d'événements, dans l'ordre d'annonce. */
const EVENT_FAMILIES = {
  levels: pageI18n.t('events.family.levels'),
  ranks: pageI18n.t('events.family.ranks'),
  tiers: pageI18n.t('events.family.tiers'),
  notions: pageI18n.t('events.family.notions'),
  certifications: pageI18n.t('certs.nav_label'),
  titles: pageI18n.t('certs.titles'),
};
const NOTION_CAPS = [10, 50, 100];
const S_DOMAIN_CAPS = [3, 10];
const NATION_SHARES = [0.5, 1];
const ANSWER_SHARES = [0.25, 0.5, 0.75];
const SHARE_MESSAGES = {
  0.25: 'events.title_share.quarter',
  0.5: 'events.title_share.half',
  0.75: 'events.title_share.three_quarters',
};
const OBTAINED_STATES = ['obtained', 'crowned'];
const STATUS_HREF = '#/status';
/* Textes français, pour reconnaître les événements enregistrés en texte. */
const FRENCH_STRINGS = globalThis.STRINGS_FR ?? require('./strings-fr.js');
/* Rendu d'un événement : textes, états et noms lus dans l'état de la visite courante. */
const PAGE_WRITER = {
  t: (key, params) => pageI18n.t(key, params),
  state: identifierLabel,
  name: item => item.shown ?? item.label ?? item.name,
};
const FRENCH_WRITER = {
  t: (key, params = {}) => FRENCH_STRINGS[key].replace(
    /\{(\w+)\}/g,
    (mark, name) => params[name] ?? mark,
  ),
  state: identifier => identifier,
  name: item => item.french ?? item.label ?? item.name,
};
/* Phrase française aux noms anglais, telle que la page anglaise l'a aussi enregistrée. */
const ENGLISH_NAMES_WRITER = {
  ...FRENCH_WRITER,
  name: item => item.english ?? item.label ?? item.name,
};

/** Place du rang rank dans RANK_LADDER, -1 pour un rang absent ou inconnu. */
function rankIndex(rank) {
  return RANK_LADDER.findIndex(step => step.rank === rank);
}

/** Plus haut palier de steps franchi en passant de before à after, ou null. */
function crossed(before, after, steps) {
  return steps.filter(step => before < step && after >= step).pop() ?? null;
}

/** Adresse de la vue du domaine id. */
function cardHref(id) {
  return `#/c/${encodeURIComponent(id)}`;
}

/** Texte d'un événement : key clé « events.* » du dictionnaire, params ses paramètres. */
function say(key, params = {}) {
  return {key, params};
}

/** Événement : family clé d'EVENT_FAMILIES, tone ton de rareté (0 : aucun) ou « gold ». */
function unlockEvent(family, message, tone, href) {
  return {family, ...message, tone: tone || 0, href};
}

/** Paramètre qui désigne la carte id, avec son nom à la détection. */
function cardRef(id, card) {
  return {card: id, name: card.name};
}

/** Valeur de map sous key, ou undefined si map ne la porte pas en propre. */
function ownEntry(map, key) {
  return map && Object.hasOwn(map, key) ? map[key] : undefined;
}

/**
 * Texte d'un paramètre : valeur brute, clé de texte, état, ou nom d'une carte, d'un
 * palier, d'une certification ou d'un titre de snapshot, sinon celui gardé à la détection.
 */
function paramText(value, snapshot, writer) {
  if (typeof value !== 'object') return value;
  if (value.text) return writer.t(value.text);
  if (value.state) return writer.state(value.state);
  const card = ownEntry(snapshot.cards, value.card);
  let item = card;
  if (value.title) item = ownEntry(snapshot.titles, value.title);
  else if (value.tier) item = ownEntry(card?.tiers, value.tier);
  else if (value.cert) item = card?.certs?.find(cert => cert.key === value.cert);
  return (item ? writer.name(item) : value.name) || writer.t('events.cert_unnamed');
}

/**
 * Texte affiché d'un événement ; un événement enregistré en texte le garde tel quel.
 *
 * @param {{text: string}|{key: string, params: Object}} event événement de la boîte
 * @param {Object} snapshot résultat de snapshotOf pour la visite courante
 * @param {Object} writer PAGE_WRITER, FRENCH_WRITER ou ENGLISH_NAMES_WRITER
 * @returns {string}
 */
function eventText(event, snapshot, writer = PAGE_WRITER) {
  if (typeof event.text === 'string') return event.text;
  const params = Object.entries(event.params)
    .map(([name, value]) => [name, paramText(value, snapshot, writer)]);
  return writer.t(event.key, Object.fromEntries(params));
}

/** Identité d'un événement, la même dans toutes les langues : sans les noms gardés. */
function eventIdentity(event) {
  if (typeof event.text === 'string') return event.text;
  const params = Object.entries(event.params).map(([name, value]) => (
    [name, typeof value === 'object' ? {...value, name: undefined} : value]
  ));
  return JSON.stringify([event.key, params]);
}

/** Identités sous lesquelles un événement détecté peut déjà être dans la boîte. */
function eventIdentities(event, snapshot) {
  return [
    eventIdentity(event),
    eventText(event, snapshot, FRENCH_WRITER),
    eventText(event, snapshot, ENGLISH_NAMES_WRITER),
  ];
}

/** true si event porte un texte, ou une clé connue et des paramètres lisibles. */
function isEventContent(event) {
  if (typeof event.text === 'string') return true;
  const {key, params} = event;
  const isRecord = value => (
    Boolean(value) && typeof value === 'object' && !Array.isArray(value)
  );
  const isParam = value => (
    typeof value === 'string'
    || Number.isFinite(value)
    || (isRecord(value) && Object.values(value).every(part => typeof part === 'string'))
  );
  return typeof key === 'string'
    && key.startsWith('events.')
    && pageI18n.t(key) !== key
    && isRecord(params)
    && Object.values(params).every(isParam);
}

/** Nom anglais de l'identifiant id dans l'état local brut, sinon french. */
function englishName(id, french) {
  const label = ownEntry(globalThis.SYSTEM_STATE?.names?.en, id);
  return typeof label === 'string' && label.trim() ? label : french;
}

/** Noms de la carte dans les deux langues, l'adaptateur n'en gardant qu'un. */
function cardNames(card) {
  const cards = globalThis.SYSTEM_STATE?.cards;
  const raw = Array.isArray(cards) ? cards.find(entry => entry?.id === card.id) : null;
  const french = raw?.name || card.name || card.id;
  return {french, english: englishName(card.id, french)};
}

/** Libellés d'un palier dans les deux langues : son nom en capitale, sinon son libellé. */
function tierNames(tier) {
  if (typeof tier.name !== 'string' || !tier.name) {
    return {french: tier.label || tier.code};
  }
  const capitalized = name => name[0].toLocaleUpperCase('fr') + name.slice(1);
  return {
    french: capitalized(tier.name),
    english: capitalized(englishName(tier.name, tier.name)),
  };
}

/** Noms d'une certification dans les deux langues, null sans code ni libellé. */
function certNames(cert) {
  const french = cert?.code || cert?.label || null;
  return {french, english: englishName(cert?.code, french)};
}

/** Nom affiché d'un titre : la portée du titre du Système suit la langue de la page. */
function shownTitleName(title) {
  const translated = pageI18n.language !== 'fr'
    && title.id === 'answer_system'
    && /^rang \S+/.test(title.condition);
  const scope = translated ? pageI18n.t('wheel.system') : title.scope;
  return `${title.name} (${scope})`;
}

/** État d'une carte dans snapshotOf : rang, notions commencées, paliers, certifications. */
function cardSnapshot(data, card, order) {
  const stateIndex = id => order.indexOf(data.notions?.[id]?.state);
  const tiers = cardTiers(card).filter(tier => tier?.code);
  const certs = Array.isArray(card.certifications) ? card.certifications : [];
  return {
    name: card.name || card.id,
    ...cardNames(card),
    rank: isMissing(card.rank) ? null : String(card.rank.value),
    crowned: cardReaches(data, card, RED_TONE),
    started: tiers.flatMap(tierNotions).filter(id => stateIndex(id) >= 0).length,
    tiers: Object.fromEntries(tiers.map(tier => {
      const ids = tierNotions(tier);
      return [tier.code, {
        label: tier.label || tier.code,
        ...tierNames(tier),
        ...tierProgress(data, tier),
        floor: ids.length ? Math.min(...ids.map(stateIndex)) : -1,
      }];
    })),
    certs: certs.map((cert, index) => ({
      key: String(cert?.code || cert?.label || index),
      name: cert?.label || null,
      ...certNames(cert),
      state: certState(data, card, cert),
    })),
  };
}

/**
 * État mesurable d'une visite, sérialisable en JSON.
 *
 * @param {Object} data données de la page
 * @returns {Object} reached : nombre de notions au moins à chaque état de order ; crowned
 *   d'une carte : toutes ses notions au moins rouges (cardReaches) ; floor
 *   d'un palier : place dans order de son état le plus bas, -1 s'il est vide ou si une
 *   notion est hors de order
 */
function snapshotOf(data) {
  const order = Array.isArray(data.proofOrder) ? data.proofOrder : [];
  const levels = data.levels || {};
  const cards = dataCards(data).filter(card => card?.id);
  const notions = Object.values(data.notions || {});
  const measured = value => (
    isMeasured(value) && Number.isFinite(value.value) ? value.value : null
  );
  const titles = (Array.isArray(data.titles) ? data.titles : []).filter(title => title?.id);
  const achievements = Array.isArray(data.achievements) ? data.achievements : [];
  return {
    version: SNAPSHOT_VERSION,
    order,
    levelTarget: Number.isFinite(levels.levelTarget) ? levels.levelTarget : null,
    level42: measured(levels.level42),
    levelSystem: measured(levels.systemLevel),
    rank42: xpRank(levels),
    rankSystem: averageRank(cards),
    reached: order.map((state, index) => (
      notions.filter(notion => order.indexOf(notion?.state) >= index).length
    )),
    cards: Object.fromEntries(cards.map(card => [card.id, cardSnapshot(data, card, order)])),
    titles: Object.fromEntries(titles.map(title => [title.id, {
      name: `${title.name} (${title.scope})`,
      shown: shownTitleName(title),
      ratio: titleProgress(title)?.ratio ?? null,
      obtained: title.obtained?.value === true,
    }])),
    achievements: Object.fromEntries(achievements.filter(item => item?.name).map(item => [
      item.id || item.name,
      {name: item.name, obtained: Boolean(item.obtained), title: item.title || null},
    ])),
  };
}

/** true si value a la forme d'un résultat de snapshotOf de la version courante. */
function isSnapshot(value) {
  const isMap = part => Boolean(part) && typeof part === 'object' && !Array.isArray(part);
  return isMap(value)
    && value.version === SNAPSHOT_VERSION
    && Array.isArray(value.order)
    && Array.isArray(value.reached)
    && [value.cards, value.titles, value.achievements].every(isMap);
}

/** Niveaux : passage de niveau, niveau cible atteint ou dépassé, nouveau rang du bloc. */
function levelEvents(before, after) {
  const gauges = [
    ['wheel.level_42', 'level42', 'rank42'],
    ['status_view.system_level', 'levelSystem', 'rankSystem'],
  ];
  return gauges.flatMap(([text, level, rank]) => {
    const gauge = {text};
    const was = before[level];
    const now = after[level];
    const tone = rankTone(after[rank]);
    const target = after.levelTarget;
    const moved = Number.isFinite(was) && Number.isFinite(now);
    const reached = moved && Number.isFinite(target) && was < target && now >= target;
    return [
      moved && Math.floor(now) > Math.floor(was)
        && unlockEvent(
          'levels',
          say('events.level_reached', {gauge, level: Math.floor(now)}),
          tone,
        ),
      reached && unlockEvent(
        'levels',
        say(
          now > target ? 'events.target_exceeded' : 'events.target_reached',
          {gauge, target},
        ),
        tone,
      ),
      rankIndex(after[rank]) > rankIndex(before[rank])
        && unlockEvent('levels', say('events.gauge_rank', {gauge, rank: after[rank]}), tone),
    ].filter(Boolean).map(event => ({...event, href: STATUS_HREF}));
  });
}

/** Nombre de cartes de snapshot au moins au rang rank. */
function countAtRank(snapshot, rank) {
  const floor = rankIndex(rank);
  return Object.values(snapshot.cards).filter(card => rankIndex(card?.rank) >= floor).length;
}

/** Rangs : nouveau rang d'un domaine, puis les caps de l'ensemble des domaines. */
function rankEvents(before, after) {
  const events = Object.entries(after.cards)
    .filter(([id, card]) => rankIndex(card.rank) > rankIndex(before.cards[id]?.rank))
    .map(([id, card]) => unlockEvent(
      'ranks',
      say('events.card_rank', {card: cardRef(id, card), rank: card.rank}),
      rankTone(card.rank),
      cardHref(id),
    ));
  const size = snapshot => Object.keys(snapshot.cards).length;
  const share = snapshot => countAtRank(snapshot, 'Nation') / (size(snapshot) || 1);
  const allAt = (snapshot, rank) => (
    size(snapshot) > 0 && countAtRank(snapshot, rank) === size(snapshot)
  );
  const all = RANK_LADDER.map(step => step.rank).slice(1, -1)
    .filter(rank => allAt(after, rank) && !allAt(before, rank))
    .pop();
  const wide = (message, rank) => unlockEvent('ranks', message, rankTone(rank), '#/');
  for (const rank of ['S', 'Nation']) {
    if (!countAtRank(before, rank) && countAtRank(after, rank)) {
      events.push(wide(say('events.first_domain_rank', {rank}), rank));
    }
  }
  const cap = crossed(countAtRank(before, 'S'), countAtRank(after, 'S'), S_DOMAIN_CAPS);
  if (cap) events.push(wide(say('events.domains_rank_s', {count: cap}), 'S'));
  if (all) events.push(wide(say('events.all_domains_rank', {rank: all}), all));
  const nation = crossed(share(before), share(after), NATION_SHARES);
  if (nation) {
    const key = nation === 1 ? 'events.all_domains_nation' : 'events.half_domains_nation';
    events.push(wide(say(key), 'Nation'));
  }
  return events;
}

/**
 * Paliers : palier complet, nouvelle couleur, niveau maximum, domaine au maximum. Un
 * palier qui change de couleur en se complétant n'annonce que sa couleur.
 */
function tierEvents(before, after) {
  const top = after.order.length - 1;
  const maxed = card => {
    const tiers = Object.values(card?.tiers || {});
    return top >= 1 && tiers.length > 0 && tiers.every(tier => tier.floor === top);
  };
  return Object.entries(after.cards).flatMap(([id, card]) => {
    const past = before.cards[id];
    const events = Object.entries(card.tiers).flatMap(([code, tier]) => {
      const was = past?.tiers?.[code];
      const names = {
        card: cardRef(id, card),
        tier: {card: id, tier: code, name: tier.label},
      };
      const tone = stateLevel({proofOrder: after.order}, after.order[tier.floor]);
      const full = entry => Boolean(entry) && entry.total > 0 && entry.lit === entry.total;
      const raised = tier.floor >= 1 && tier.floor > (was?.floor ?? -1);
      const state = {state: after.order[tier.floor]};
      return [
        full(tier) && !full(was) && !raised
          && unlockEvent('tiers', say('events.tier_complete', names), tone),
        raised && tier.floor < top && unlockEvent(
          'tiers',
          say('events.tier_color', {...names, state}),
          tone,
        ),
        raised && tier.floor === top && unlockEvent(
          'tiers',
          say('events.tier_max', {...names, state}),
          tone,
        ),
      ];
    });
    events.push(maxed(card) && !maxed(past) && unlockEvent(
      'tiers',
      say('events.domain_max', {card: cardRef(id, card)}),
      RARITY_LEVELS,
    ));
    return events.filter(Boolean).map(event => ({...event, href: cardHref(id)}));
  });
}

/**
 * Notions : première notion d'un domaine, domaine couronné (toutes ses notions au moins
 * rouges), roue entière couronnée, premier accès à un état, caps par état.
 */
function notionEvents(before, after) {
  const proof = {proofOrder: after.order};
  const red = after.order.find(state => stateLevel(proof, state) === RED_TONE);
  const whole = snapshot => {
    const cards = Object.values(snapshot.cards);
    return cards.length > 0 && cards.every(card => card?.crowned);
  };
  const events = Object.entries(after.cards).flatMap(([id, card]) => [
    card.started > 0 && !(before.cards[id]?.started > 0)
      && unlockEvent(
        'notions',
        say('events.first_card_notion', {card: cardRef(id, card)}),
        0,
        cardHref(id),
      ),
    card.crowned && !before.cards[id]?.crowned && unlockEvent(
      'notions',
      say('events.domain_crowned', {card: cardRef(id, card), state: {state: red}}),
      RED_TONE,
      cardHref(id),
    ),
  ]).filter(Boolean);
  if (whole(after) && !whole(before)) {
    events.push(unlockEvent('notions', say('events.wheel_crowned'), RED_TONE, '#/'));
  }
  if (after.order.join('|') !== before.order.join('|')) return events;
  after.order.forEach((state, index) => {
    const was = before.reached[index] || 0;
    const now = after.reached[index] || 0;
    const tone = stateLevel({proofOrder: after.order}, state);
    const cap = crossed(was, now, NOTION_CAPS);
    if (!was && now) {
      const message = say('events.first_notion', {state: {state}});
      events.push(unlockEvent('notions', message, tone, '#/'));
    }
    if (cap) {
      const message = say('events.notions_cap', {count: cap, state: {state}});
      events.push(unlockEvent('notions', message, tone, '#/'));
    }
  });
  return events;
}

/** Certifications : accessible, obtenue, passée au violet, domaine complet, première. */
function certificationEvents(before, after) {
  const obtained = cert => OBTAINED_STATES.includes(cert?.state);
  const count = snapshot => Object.values(snapshot.cards)
    .flatMap(card => card?.certs || [])
    .filter(obtained).length;
  const complete = card => card?.certs?.length > 0 && card.certs.every(obtained);
  const events = Object.entries(after.cards).flatMap(([id, card]) => {
    const past = before.cards[id];
    const rows = card.certs.flatMap((cert, index) => {
      const was = past?.certs?.[index];
      const tone = CERT_STATES[cert.state]?.tone;
      const ref = {card: id, cert: cert.key, ...(cert.name && {name: cert.name})};
      const announced = key => (
        unlockEvent('certifications', say(key, {cert: ref}), tone)
      );
      return [
        cert.state === 'accessible' && was?.state !== 'accessible' && !obtained(was)
          && announced('events.cert_accessible'),
        obtained(cert) && !obtained(was) && announced('events.cert_obtained'),
        cert.state === 'crowned' && was?.state === 'obtained'
          && announced('events.cert_crowned'),
      ];
    });
    rows.push(complete(card) && !complete(past) && unlockEvent(
      'certifications',
      say('events.domain_certs', {card: cardRef(id, card)}),
      CERT_STATES.crowned.tone,
    ));
    return rows.filter(Boolean).map(event => ({...event, href: cardHref(id)}));
  });
  if (!count(before) && count(after)) {
    events.push(unlockEvent(
      'certifications',
      say('events.first_cert'),
      CERT_STATES.obtained.tone,
      STATUS_HREF,
    ));
  }
  return events;
}

/**
 * Titres : avancement d'un titre chiffré, titre obtenu, achievement de 42 obtenu et titre
 * qu'il donne. Une liste d'achievements lue pour la première fois n'annonce rien.
 */
function titleEvents(before, after) {
  const events = Object.entries(after.titles).flatMap(([id, title]) => {
    const was = before.titles[id];
    const share = crossed(was?.ratio ?? 0, title.ratio ?? 0, ANSWER_SHARES);
    const params = {title: {title: id, name: title.shown}};
    if (title.obtained) {
      return was?.obtained ? [] : [say('events.title_obtained', params)];
    }
    return share ? [say(SHARE_MESSAGES[share], params)] : [];
  });
  const known = Object.keys(before.achievements).length > 0;
  for (const [key, item] of Object.entries(after.achievements)) {
    if (!known || !item.obtained || before.achievements[key]?.obtained) continue;
    const achievement = item.name || key;
    events.push(item.title
      ? say('events.achievement_titled', {achievement, title: item.title})
      : say('events.achievement', {achievement}));
  }
  return events.map(message => unlockEvent('titles', message, 'gold', STATUS_HREF));
}

/**
 * Événements débloqués entre deux visites, dans l'ordre d'EVENT_FAMILIES.
 *
 * @param {Object} before résultat de snapshotOf à la visite précédente
 * @param {Object} after résultat de snapshotOf à la visite courante
 * @returns {{family: string, key: string, params: Object, tone: number|string,
 *   href: string}[]} vide si before n'est pas un état de la version courante
 */
function detectEvents(before, after) {
  if (!isSnapshot(before) || !isSnapshot(after)) return [];
  return [levelEvents, rankEvents, tierEvents, notionEvents, certificationEvents, titleEvents]
    .flatMap(detect => detect(before, after));
}

if (typeof module !== 'undefined') {
  module.exports = {
    SNAPSHOT_VERSION,
    EVENT_FAMILIES,
    snapshotOf,
    isSnapshot,
    detectEvents,
    eventText,
    eventIdentity,
    eventIdentities,
    isEventContent,
  };
}
