'use strict';

/*
 * Système : routage par l'adresse et page de repli.
 *
 * L'état vit dans le fragment d'adresse : « #/ » la roue, « #/domain/<carte> » un domaine,
 * « #/domain/<carte>/<palier> » un palier, « #/status » la fenêtre de statut. Recharger,
 * partager ou revenir en arrière rend le même écran. Échap ferme l'infobulle ouverte,
 * sinon remonte d'un niveau. Descendre d'un niveau joue le son d'ouverture, remonter
 * celui de fermeture (sound.js). « #/status/<certification> » et
 * « #/domain/<carte>/cert/<rang> » ouvrent la carte d'une certification au premier plan.
 * « ?demo » dans l'adresse charge les données fictives de demo.js, signalées dans la
 * barre du haut : « ?demo=over » y ajoute un niveau 42 au-delà de sa cible, « ?demo=red »
 * et « ?demo=red-all » des domaines aux notions toutes au moins rouges, « ?demo=events »
 * une visite précédente fictive qui déclenche l'annonce (inbox.js).
 */

const PAGE_TITLE = t('app.title');
const ROUTE_DEPTHS = {wheel: 0, status: 1, section: 1, tier: 2, cert: 2};

/**
 * Route décrite par un fragment d'adresse.
 *
 * parseRoute('#/domain/linux/beginner') -> {name: 'tier', card: 'linux', tier: 'beginner'}
 *
 * @param {string} hash fragment, avec ou sans « # »
 * @returns {{name: string, card?: string, tier?: string}} name : wheel, section, tier
 *   ou status ; un fragment inconnu renvoie la roue
 */
function parseRoute(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(part => {
    try {
      return decodeURIComponent(part);
    } catch {
      return part;
    }
  });
  if (parts[0] === 'status') return {name: 'status', cert: parts[1]};
  // « c » : préfixe des anciens liens, encore acceptés.
  const domain = parts[0] === 'domain' || parts[0] === 'c';
  if (domain && parts[2] === 'cert' && parts[3]) {
    return {name: 'section', card: parts[1], cert: `${parts[1]}.${parts[3]}`};
  }
  if (domain && parts[2]) return {name: 'tier', card: parts[1], tier: parts[2]};
  if (domain && parts[1]) return {name: 'section', card: parts[1]};
  return {name: 'wheel'};
}

/** Fragment du niveau au-dessus de route, ou null depuis la roue. */
function parentHash(route) {
  if (route.name === 'tier') return `#/domain/${encodeURIComponent(route.card)}`;
  return route.name === 'wheel' ? null : '#/';
}

/** Premier lien affiché de root qui mène au fragment hash, ou undefined. */
function linkTo(root, hash) {
  return [...root.querySelectorAll('a')].find(
    link => link.getAttribute('href') === hash && link.getClientRects().length,
  );
}

/** Affiche la vue de la route courante dans root ; renvoie le titre de l'onglet. */
function renderRoute(root, data, route, session) {
  const card = dataCards(data).find(entry => entry?.id === route.card);
  const tier = cardTiers(card).find(entry => entry?.code === route.tier);
  const origin = session.origin;
  session.origin = null;
  if (route.name === 'status') {
    renderStatus(root, data, route.cert);
    return t('status_view.heading');
  }
  if (route.name === 'wheel') {
    renderWheel(root, data, {
      intro: !session.introPlayed,
      onOrigin: point => {
        session.origin = point;
      },
    });
    session.introPlayed = true;
    return null;
  }
  if (!card || (route.name === 'tier' && !tier)) {
    const missing = card
      ? t('app.missing_tier', {tier: route.tier})
      : t('app.missing_card', {card: route.card});
    root.replaceChildren(systemWindow(
      {title: t('app.not_found'), className: 'fatal'},
      el('p', {text: missing}),
      el('a', {className: 'button', text: t('app.back_to_wheel'), attrs: {href: '#/'}}),
    ));
    return t('app.not_found');
  }
  if (route.name === 'tier') {
    renderTier(root, data, card, tier);
    return t('section.tier_heading', {name: card.name, tier: tier.label});
  }
  renderSection(root, data, card, origin, route.cert);
  return card.name;
}

/** Signale les données fictives dans la barre du haut, avec le lien qui rend les vraies. */
function showDemoNotice() {
  const link = el('a', {
    className: 'button',
    text: t('app.demo_notice'),
    attrs: {href: 'index.html', 'data-menu-item': ''},
  });
  document.querySelector('.topnav').prepend(link);
  registerMenuItem(link);
}

/**
 * Mémoire de visite selon le mode de « ?demo » : la vraie hors démonstration, une à part
 * sous « ?demo », et une visite précédente fictive, jamais conservée, sous « ?demo=events ».
 *
 * @param {string|null} mode valeur de « ?demo », null hors démonstration
 * @param {Object} snapshot résultat de snapshotOf pour la visite courante
 * @param {boolean} complete faux pour un état partiel ou vide, jamais conservé
 * @returns {Object} résultat de visitStore ou de memoryStore
 */
function visitStoreFor(mode, snapshot, complete) {
  if (mode === 'events') {
    return memoryStore({snapshot: demoPastVisit(snapshot), events: [], unread: 0});
  }
  if (!complete) return memoryStore({snapshot, events: [], unread: 0});
  return visitStore(mode === null ? VISIT_KEY : `${VISIT_KEY}:demo`);
}

/**
 * Démarre la page : données, infobulle, boîte d'événements, routage et touche Échap.
 *
 * @param {{data: ?Object, error: ?Object}} loaded résultat de loadPageData
 */
function startApp({data: source, error}) {
  const root = byId('view');
  const tips = initTips(byId('tip'));
  if (!isDataObject(source)) {
    root.replaceChildren(dataFailureWindow(error));
    return;
  }
  const params = new URLSearchParams(location.search);
  const demo = params.has('demo');
  const data = demo ? withDemoData(source, params.get('demo')) : source;
  if (demo) showDemoNotice();
  initSound(byId('sound-toggle'));
  const snapshot = snapshotOf(data);
  const inbox = initInbox(
    {
      button: byId('inbox-toggle'),
      count: byId('inbox-count'),
      panel: byId('inbox'),
      layer: byId('unlocks'),
    },
    snapshot,
    visitStoreFor(params.get('demo'), snapshot, isCompleteData(source)),
    params.get('demo') === null && isCompleteData(source) ? pageSync() : null,
  );
  const session = {origin: null, introPlayed: false, started: false, depth: 0, view: null};
  const statusLink = byId('nav-status');
  const show = event => {
    const route = parseRoute(location.hash);
    // Lu avant le rendu, qui peut retirer l'élément : vrai si le retour vient du clavier.
    const keyboard = document.activeElement?.matches(':focus-visible');
    tips.hide();
    const title = renderRoute(root, data, route, session);
    document.title = title ? `${title}, ${PAGE_TITLE}` : PAGE_TITLE;
    if (route.name === 'status') statusLink.setAttribute('aria-current', 'page');
    else statusLink.removeAttribute('aria-current');
    const view = `${route.name} ${route.card || ''} ${route.tier || ''}`;
    if (view !== session.view) scrollTo(0, 0);
    session.view = view;
    const depth = ROUTE_DEPTHS[route.cert ? 'cert' : route.name];
    if (session.started) {
      const back = keyboard && depth < session.depth;
      const opener = back && linkTo(root, new URL(event.oldURL).hash);
      if (opener) opener.focus();
      else root.focus({preventScroll: true});
      playSound(depth > session.depth ? 'open' : 'close');
    }
    session.depth = depth;
    session.started = true;
  };
  addEventListener('hashchange', show);
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    // La bulle se ferme d'abord, y compris dans une carte ouverte, qui reste alors ouverte.
    if (tips.isOpen()) {
      event.preventDefault();
      tips.hide();
      return;
    }
    if (document.querySelector('dialog[open]')) return;
    if (inbox.isOpen() || isTopMenuOpen() || inbox.dismiss()) return;
    const parent = parentHash(parseRoute(location.hash));
    if (parent) location.hash = parent;
  });
  show();
}

document.addEventListener('DOMContentLoaded', () => loadPageData(startApp));
