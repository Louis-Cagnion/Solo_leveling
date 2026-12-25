'use strict';

/*
 * Système : page du réseau des notions, autour de la scène 3D.
 *
 * Premier écran : le réseau seul, en arbre autour de sa notion racine. À gauche, le choix
 * de la disposition et la légende des types et des statuts de lien ; cliquer un type
 * filtre le réseau. À droite, la liste des connexions, un groupe repliable par type,
 * fermé par défaut. Le détail ne s'ouvre qu'au clic sur une connexion (liste ou lien de
 * la scène) ; cliquer une notion met ses liens en avant, réduit la liste à ceux-ci et
 * permet de centrer l'arbre sur elle. Le choix vit dans le fragment d'adresse (layout,
 * root, kind, node, link).
 */

const PROOF_TIP = t('network.proof_tip');
const LIMIT_TIP = t('network.limit_tip');
const EMPTY_STATE_TEXT = t('network.no_data');

/**
 * Choix lu dans le fragment d'adresse, valeurs absentes à null ; une disposition
 * inconnue vaut la première de LAYOUT_MODES.
 *
 * @param {string} hash fragment, avec ou sans « # »
 * @returns {{layout: string, root: ?string, kind: ?string, node: ?string, link: ?number}}
 */
function readChoice(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const link = Number.parseInt(params.get('link'), 10);
  const layout = params.get('layout');
  return {
    layout: LAYOUT_MODES.some(mode => mode.code === layout) ? layout : LAYOUT_MODES[0].code,
    root: params.get('root'),
    kind: params.get('kind'),
    node: params.get('node'),
    link: Number.isInteger(link) ? link : null,
  };
}

/** Fragment d'adresse du choix choice, clés nulles et disposition par défaut omises. */
function choiceHash(choice) {
  const params = new URLSearchParams();
  for (const key of ['layout', 'root', 'kind', 'node', 'link']) {
    const value = choice[key];
    const implied = key === 'layout' && value === LAYOUT_MODES[0].code;
    if (value !== null && value !== undefined && !implied) params.set(key, value);
  }
  return `#${params}`;
}

/** Boutons du choix de disposition, celui de current enfoncé, définition en infobulle. */
function layoutSwitch(current) {
  return el('ul', {className: 'layout-modes'}, LAYOUT_MODES.map(mode => el(
    'li',
    {},
    el('button', {
      className: 'layout-mode',
      text: mode.label,
      attrs: {
        type: 'button',
        'data-layout': mode.code,
        'aria-pressed': String(mode.code === current),
        'data-tip': t('network.definition_tip', mode),
      },
    }),
  )));
}

/**
 * Vue du réseau pour un choix : ce que la scène affiche, met en avant et étiquette, et
 * les liens de la liste.
 *
 * @param {Object} network résultat de buildNetwork
 * @param {{kind: ?string, node: ?string, link: ?number}} choice choix courant
 * @param {?string} root racine de la disposition, toujours étiquetée si elle est affichée
 * @returns {{nodes: Set, links: Set, focus: ?Set, focusLinks: ?Set, labels: string[],
 *   selected: ?string, listed: Object[], link: ?Object}} link : lien choisi s'il est
 *   affiché ; listed : liens de la liste
 */
function buildView(network, choice, root) {
  const shown = network.links.filter(link => !choice.kind || link.kind === choice.kind);
  const nodes = linkedIds(shown);
  const selected = nodes.has(choice.node) ? choice.node : null;
  const touching = selected
    ? shown.filter(entry => entry.source === selected || entry.target === selected)
    : null;
  const link = (touching || shown).find(entry => entry.index === choice.link) || null;
  const focused = link ? [link] : touching;
  return {
    nodes,
    links: new Set(shown.map(entry => entry.index)),
    focus: focused ? linkedIds(focused) : null,
    focusLinks: focused ? new Set(focused.map(entry => entry.index)) : null,
    labels: [...new Set([...(link ? [link.source, link.target] : [selected]), root])]
      .filter(Boolean),
    selected,
    listed: touching || shown,
    link,
  };
}

/** Trait d'exemple d'un lien : couleur du type, épaisseur et motif du statut. */
function linkSwatch(kind, status) {
  const swatch = el('span', {
    className: 'swatch',
    attrs: {'data-pattern': status.pattern, 'aria-hidden': 'true'},
  });
  swatch.style.setProperty('--swatch-color', `var(${kind.style.token})`);
  const width = Math.max(2, Math.round(status.radius * 12));
  swatch.style.setProperty('--swatch-width', `${width}px`);
  return swatch;
}

/** Pictogramme entre les deux notions d'un lien : flèche si le type est orienté. */
function linkArrow(kind) {
  const path = kind.directed ? 'M2 8H13M9.5 4.5L13 8L9.5 11.5' : 'M2 6H14M2 10H14';
  return svgEl(
    'svg',
    {class: 'icon link-arrow', viewBox: '0 0 16 16', 'aria-hidden': 'true'},
    svgEl('path', {d: path}),
  );
}

/** Texte lu d'un lien : « A, prérequis de, B ». */
function linkSentence(data, network, link) {
  const kind = kindInfo(data, link.kind);
  const name = id => shortLabel(network.byId.get(id).label);
  return `${name(link.source)}, ${kind.outgoing}, ${name(link.target)}`;
}

/** Bouton d'une connexion de la liste : trait, « A → B » en titres courts. */
function connectionButton(data, network, link, pressed) {
  const kind = kindInfo(data, link.kind);
  const name = id => shortLabel(network.byId.get(id).label);
  return el(
    'button',
    {
      className: 'connection',
      attrs: {
        type: 'button',
        'data-link': link.index,
        'aria-pressed': String(pressed),
        'aria-label': linkSentence(data, network, link),
      },
    },
    linkSwatch(kind, statusStyle(link.status)),
    el(
      'span',
      {className: 'connection-text'},
      name(link.source),
      linkArrow(kind),
      name(link.target),
    ),
  );
}

/**
 * Liste des connexions de view : un groupe repliable par type, ou le texte qui dit qu'il
 * n'y en a pas. Un groupe est ouvert s'il est seul, s'il contient le lien choisi ou si
 * son type figure dans opened ; fermé sinon.
 *
 * @param {Object} data données de la page
 * @param {Object} network résultat de buildNetwork
 * @param {Object} view résultat de buildView
 * @param {Set<string>} opened codes des types ouverts à la main
 * @returns {HTMLElement[]}
 */
function connectionList(data, network, view, opened) {
  if (!view.listed.length) {
    return [el('p', {className: 'empty', text: t('network.no_connection')})];
  }
  const kinds = kindSummary(data, view.listed);
  return kinds.map(kind => {
    const open = kinds.length === 1 || view.link?.kind === kind.code || opened.has(kind.code);
    return el(
      'details',
      {className: 'connection-group', attrs: {'data-kind': kind.code, open: open && ''}},
      el(
        'summary',
        {},
        linkSwatch(kind, statusStyle('demonstrated')),
        el('span', {text: capitalizeFirst(kind.label)}),
        el('span', {className: 'legend-count', text: String(kind.count)}),
        icon('chevron'),
      ),
      el('ul', {}, view.listed.filter(link => link.kind === kind.code).map(link => el(
        'li',
        {},
        connectionButton(data, network, link, view.link?.index === link.index),
      ))),
    );
  });
}

/** Légende des types : un bouton filtre par type, sa définition en infobulle. */
function kindLegend(data, network, choice) {
  const kinds = kindSummary(data, network.links);
  if (!kinds.length) return el('p', {className: 'empty', text: t('network.no_kind')});
  return el('ul', {className: 'legend-list'}, kinds.map(kind => el(
    'li',
    {},
    el(
      'button',
      {
        className: 'legend-kind',
        attrs: {
          type: 'button',
          'data-kind': kind.code,
          'aria-pressed': String(choice.kind === kind.code),
        },
      },
      linkSwatch(kind, statusStyle('demonstrated')),
      el('span', {text: capitalizeFirst(kind.label)}),
      el('span', {className: 'legend-count', text: String(kind.count)}),
    ),
    info(t('network.definition_tip', {label: kind.label, meaning: kind.style.meaning})),
  )));
}

/** Légende des statuts : épaisseur et trait de chacun, sa définition en infobulle. */
function statusLegend(data, network) {
  const neutral = {style: {token: '--text'}};
  const statuses = statusSummary(data, network.links);
  if (!statuses.length) return el('p', {className: 'empty', text: t('network.no_status')});
  return el('ul', {className: 'legend-list'}, statuses.map(status => el(
    'li',
    {className: 'legend-status'},
    linkSwatch(neutral, status.style),
    el('span', {text: capitalizeFirst(status.label)}),
    el('span', {className: 'legend-count', text: String(status.count)}),
    info(t('network.definition_tip', {
      label: status.label,
      meaning: status.style.meaning,
    })),
  )));
}

/** Notion d'un bout de lien : titre court, libellé complet en infobulle. */
function endpoint(network, id) {
  const label = network.byId.get(id).label;
  return el('span', {
    className: 'detail-end',
    text: shortLabel(label),
    attrs: tipAttrs(frenchSpacing(label.replace(/`/g, ''))),
  });
}

/** Limite et preuve d'un lien, repliées derrière « Voir la preuve », ou le texte d'absence. */
function proofBlock(link) {
  if (!link.limit && !link.proof) {
    return el('p', {className: 'empty', text: t('network.no_proof')});
  }
  const line = (term, value, tip) => value && [
    el('dt', {}, term, info(tip)),
    el('dd', {}, richText(value)),
  ];
  return el(
    'details',
    {className: 'proof'},
    el('summary', {text: t('network.show_proof')}),
    el(
      'dl',
      {},
      line(t('network.proof'), link.proof, PROOF_TIP),
      line(t('network.limit'), link.limit, LIMIT_TIP),
    ),
  );
}

/** Fenêtre de détail d'un lien : A, sens du lien, B, type, statut, preuve repliée. */
function detailWindow(data, network, link) {
  const kind = kindInfo(data, link.kind);
  const status = statusStyle(link.status);
  const statusName = statusLabel(data, link.status);
  const close = el(
    'button',
    {
      className: 'detail-close',
      attrs: {type: 'button', 'aria-label': t('network.close_connection')},
    },
    icon('close'),
  );
  return systemWindow(
    {title: t('network.connection'), className: 'detail-window'},
    close,
    el(
      'p',
      {className: 'detail-pair'},
      endpoint(network, link.source),
      el('span', {className: 'detail-phrase', text: kind.outgoing}),
      endpoint(network, link.target),
    ),
    el(
      'p',
      {className: 'detail-meta'},
      linkSwatch(kind, status),
      el('span', {text: t('network.detail_kind', {kind: kind.label})}),
      info(t('network.definition_tip', {label: kind.label, meaning: kind.style.meaning})),
      el('span', {text: t('network.detail_status', {status: statusName})}),
      info(t('network.definition_tip', {label: statusName, meaning: status.meaning})),
    ),
    proofBlock(link),
  );
}

/** Phrase de portée de la liste : nombre de connexions, filtre et notion choisie. */
function scopeText(data, network, choice, view) {
  const count = view.listed.length;
  if (view.selected) {
    const name = shortLabel(network.byId.get(view.selected).label);
    return tn('network.scope.node', count, {name});
  }
  if (choice.kind) {
    const kind = kindInfo(data, choice.kind).label;
    return tn('network.scope.kind', count, {kind, total: network.links.length});
  }
  return tn('network.scope.all', count);
}

/** Texte qui signale une section absente de l'état, à l'emplacement qu'elle occupe. */
function missingNotice(section) {
  return el('p', {
    className: 'empty missing-section',
    text: t('network.missing_panel', {section}),
  });
}

/**
 * Contenu d'un panneau tiré de la section relations : le texte d'un état vide, sinon le
 * signalement de la section absente, sinon le résultat de build.
 *
 * @param {Object} data données de la page
 * @param {function(): (HTMLElement|HTMLElement[])} build contenu du panneau rempli
 * @returns {HTMLElement[]}
 */
function relationsPanel(data, build) {
  if (data.empty) return [el('p', {className: 'empty', text: EMPTY_STATE_TEXT})];
  if (data.missingSections?.includes('relations')) return [missingNotice('relations')];
  return [build()].flat();
}

/**
 * Sélecteur qui retrouve un bouton après un nouveau rendu : le même choix, ou pour la
 * fermeture de la fiche la connexion shownLink ; chaîne sans effet sinon.
 */
function focusSelector(node, shownLink) {
  if (node.classList.contains('detail-close')) return `[data-link="${shownLink}"]`;
  const name = ['data-layout', 'data-link', 'data-kind'].find(key => node.hasAttribute(key));
  return name ? `button[${name}="${CSS.escape(node.getAttribute(name))}"]` : ':not(*)';
}

/**
 * Pose sur l'en-tête de chaque panneau le bouton qui le replie ; la feuille de style ne le
 * montre qu'à la largeur d'une tablette.
 *
 * @param {HTMLElement} page conteneur des panneaux « .panel »
 */
function initFolds(page) {
  for (const panel of page.querySelectorAll('.panel')) {
    const head = panel.querySelector('.window-head');
    const button = el(
      'button',
      {
        className: 'panel-fold',
        attrs: {
          type: 'button',
          'aria-expanded': 'true',
          'aria-label': head.textContent.trim(),
        },
      },
      icon('chevron'),
    );
    button.addEventListener('click', () => {
      const folded = panel.classList.toggle('is-folded');
      button.setAttribute('aria-expanded', String(!folded));
    });
    head.append(button);
  }
}

/**
 * Démarre la page du réseau : données, scène, panneaux et écouteurs.
 *
 * @param {{data: ?Object, error: ?Object}} loaded résultat de loadPageData
 */
function startNetwork({data, error}) {
  const tip = byId('tip');
  const tips = initTips(tip);
  const page = byId('view');
  initSound(byId('sound-toggle'));
  if (!isDataObject(data)) {
    page.replaceChildren(dataFailureWindow(error));
    return;
  }
  initFolds(page);
  const missing = new Set(data.missingSections || []);
  const network = buildNetwork(data);
  const inbox = initInbox(
    {
      button: byId('inbox-toggle'),
      count: byId('inbox-count'),
      panel: byId('inbox'),
      layer: byId('unlocks'),
    },
    snapshotOf(data),
    isCompleteData(data)
      ? visitStore(VISIT_KEY)
      : memoryStore({snapshot: snapshotOf(data), events: [], unread: 0}),
    isCompleteData(data) ? pageSync() : null,
  );
  const parts = {
    kinds: byId('kinds'),
    statuses: byId('statuses'),
    scope: byId('scope'),
    list: byId('connections'),
    detail: byId('detail'),
    showAll: byId('show-all'),
    stage: byId('stage'),
    layouts: byId('layouts'),
    rootLine: byId('root-line'),
    center: byId('center-node'),
  };
  const opened = new Set();
  let shownLink = null;
  const go = changes => {
    location.hash = choiceHash({...readChoice(location.hash), ...changes});
  };
  const mounted = {scene: null, key: null, root: null};
  const handlers = {
    onPick: ({node, link}) => go({node, link}),
    onHover: (id, rect) => {
      tip.hidden = !id;
      if (!id) return;
      const node = network.byId.get(id);
      const state = node.state
        ? identifierLabel(node.state)
        : t('network.node_untracked');
      const name = shortLabel(node.label);
      tip.textContent = frenchSpacing(t('network.node_tip', {name, state}));
      placeTip(tip, {getBoundingClientRect: () => rect});
    },
    onFailure: message => showStageMessage(parts.stage, message),
  };

  /** Monte la scène de la disposition et de la racine de choice, si elles ont changé. */
  const mount = choice => {
    const key = `${choice.layout}|${choice.root}`;
    if (key === mounted.key) return;
    mounted.key = key;
    mounted.scene?.dispose();
    mounted.scene = null;
    const layout = layoutFor(network, choice.layout, choice.root);
    mounted.root = layout.root;
    const absent = ['notions', 'relations'].filter(section => missing.has(section));
    // Les gestes de la scène ne s'annoncent que si elle existe.
    const showHints = shown => {
      for (const hint of document.querySelectorAll('.hint-pointer, .hint-touch')) {
        hint.hidden = !shown;
      }
    };
    showHints(false);
    if (data.empty || absent.length) {
      const text = data.empty
        ? EMPTY_STATE_TEXT
        : absent.map(section => t('network.missing_section', {section})).join(' ');
      parts.stage.querySelector('.stage-message')?.remove();
      parts.stage.append(el('p', {className: 'stage-message', text}));
      return;
    }
    if (!network.links.length) {
      showStageMessage(parts.stage, t('network.no_relation'));
      return;
    }
    parts.stage.querySelector('.stage-message')?.remove();
    try {
      const marked = {...layout, markedRoot: choice.root ? layout.root : null};
      mounted.scene = createScene(parts.stage, data, network, marked, handlers);
      showHints(true);
    } catch (error) {
      showStageMessage(parts.stage, error.message);
    }
  };
  parts.statuses.replaceChildren(data.empty
    ? el('p', {className: 'empty', text: EMPTY_STATE_TEXT})
    : statusLegend(data, network));
  for (const id of ['layouts', 'layouts-heading', 'root-line', 'reset-view', 'scope']) {
    byId(id).hidden = Boolean(data.empty);
  }

  const show = () => {
    const choice = readChoice(location.hash);
    const focused = document.activeElement;
    const again = focusSelector(focused, shownLink);
    mount(choice);
    // La racine choisie par défaut ne s'annonce pas : seule celle qu'on a voulue.
    const view = buildView(network, choice, choice.root ? mounted.root : null);
    tips.hide();
    parts.layouts.replaceChildren(layoutSwitch(choice.layout));
    parts.rootLine.textContent = '';
    if (!mounted.root) parts.rootLine.textContent = t('network.no_root');
    else if (choice.root) {
      parts.rootLine.textContent = frenchSpacing(t('network.root', {
        name: shortLabel(network.byId.get(mounted.root).label),
      }));
    }
    parts.center.hidden = !view.selected || !mounted.root || view.selected === mounted.root;
    parts.kinds.replaceChildren(
      ...relationsPanel(data, () => kindLegend(data, network, choice)),
    );
    parts.scope.textContent = missing.has('relations')
      ? ''
      : frenchSpacing(scopeText(data, network, choice, view));
    parts.list.replaceChildren(
      ...relationsPanel(data, () => connectionList(data, network, view, opened)),
    );
    const detail = view.link ? [detailWindow(data, network, view.link)] : [];
    parts.detail.replaceChildren(...detail);
    parts.showAll.hidden = !choice.kind && !view.selected && !view.link;
    const linkIndex = view.link ? view.link.index : null;
    if (linkIndex !== shownLink) playSound(view.link ? 'open' : 'close');
    shownLink = linkIndex;
    mounted.scene?.applyView(view);
    const lost = focused !== document.body && (!focused.isConnected || focused.hidden);
    if (lost) (document.querySelector(again) || parts.list).focus();
  };
  parts.layouts.addEventListener('click', event => {
    const button = event.target.closest('[data-layout]');
    if (button) go({layout: button.dataset.layout});
  });
  parts.center.addEventListener('click', () => {
    go({root: readChoice(location.hash).node});
  });
  parts.kinds.addEventListener('click', event => {
    const button = event.target.closest('[data-kind]');
    if (!button) return;
    const kind = button.dataset.kind;
    go({kind: readChoice(location.hash).kind === kind ? null : kind, node: null, link: null});
  });
  parts.list.addEventListener('click', event => {
    const button = event.target.closest('[data-link]');
    if (!button) return;
    const link = Number(button.dataset.link);
    go({link: readChoice(location.hash).link === link ? null : link});
  });
  parts.list.addEventListener('toggle', event => {
    const kind = event.target.dataset?.kind;
    if (!kind) return;
    if (event.target.open) opened.add(kind);
    else opened.delete(kind);
  }, true);
  parts.detail.addEventListener('click', event => {
    if (event.target.closest('.detail-close')) go({link: null});
  });
  parts.showAll.addEventListener('click', () => go({kind: null, node: null, link: null}));
  byId('reset-view').addEventListener('click', () => mounted.scene?.resetView());
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const choice = readChoice(location.hash);
    if (inbox.isOpen() || isTopMenuOpen() || inbox.dismiss()) return;
    if (tips.isOpen()) tips.hide();
    else if (choice.link !== null) go({link: null});
    else if (choice.node) go({node: null});
    else if (choice.kind) go({kind: null, node: null, link: null});
  });
  addEventListener('hashchange', show);
  show();
}

/**
 * Affiche dans stage un message stylé quand le rendu 3D est impossible ou vide, avec un lien
 * vers la roue des domaines ; la couche des étiquettes reste en place pour une scène montée
 * plus tard.
 */
function showStageMessage(stage, message) {
  stage.querySelector('.stage-message')?.remove();
  stage.querySelector('canvas')?.remove();
  stage.append(el(
    'div',
    {className: 'stage-message'},
    el('p', {text: t('network.stage_unavailable', {message})}),
    el('a', {
      className: 'button',
      text: t('network.stage_back'),
      attrs: {href: 'index.html'},
    }),
  ));
}

document.addEventListener('DOMContentLoaded', () => loadPageData(startNetwork));
