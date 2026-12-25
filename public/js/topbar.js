'use strict';

/*
 * Barre du haut compacte : sous COMPACT_QUERY, les liens de navigation et le choix de la
 * langue (repérés par data-menu-item) passent dans un menu replié, ouvert par le bouton
 * « Menu » à droite ; au-dessus, ils reprennent leur place. Les boutons « Événements » et
 * « Son » restent dans la barre, réduits à leur icône. Chargé après i18n.js.
 */

const COMPACT_QUERY = '(max-width: 1100px)';
const MENU_ID = 'topmenu';

/** true si le menu replié de la barre du haut est ouvert. */
function isTopMenuOpen() {
  return isPopoverOpen(document.getElementById(MENU_ID));
}

const menuState = {items: [], menu: null, compact: false};

/**
 * Ajoute à la barre un lien posé avant les autres (data-menu-item) : il suit le menu replié
 * comme les liens du départ. Sans menu dans la page, ne fait rien.
 *
 * @param {HTMLElement} node lien déjà inséré en tête de la barre
 */
function registerMenuItem(node) {
  const {items, menu, compact} = menuState;
  if (!menu) return;
  const mark = document.createComment('menu');
  node.before(mark);
  items.unshift({node, mark});
  if (compact) menu.prepend(node);
}

/** Branche le menu replié ; sans barre ou sans menu dans la page, ne fait rien. */
function initTopbar() {
  const topbar = document.querySelector('.topbar');
  const menu = document.getElementById(MENU_ID);
  if (!topbar || !menu) return;
  menuState.menu = menu;
  menuState.items = [...topbar.querySelectorAll('[data-menu-item]')].map(node => ({
    node,
    mark: document.createComment('menu'),
  }));
  for (const {node, mark} of menuState.items) node.before(mark);
  const fit = compact => {
    if (!compact && isTopMenuOpen()) menu.hidePopover();
    menuState.compact = compact;
    topbar.toggleAttribute('data-compact', compact);
    for (const {node, mark} of menuState.items) {
      if (compact) menu.append(node);
      else mark.before(node);
    }
  };
  const query = matchMedia(COMPACT_QUERY);
  fit(query.matches);
  query.addEventListener('change', event => fit(event.matches));
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.hidePopover();
  });
}

/** Le lien d'évitement donne le focus sans écrire dans l'adresse, lue par le routage. */
function initSkipLink() {
  const link = document.querySelector('.skip-link');
  link?.addEventListener('click', event => {
    event.preventDefault();
    document.querySelector(link.getAttribute('href'))?.focus();
  });
}

/** Ferme le menu ou les événements quand le focus en sort : ils masqueraient sa cible. */
function initPanelFocus() {
  document.addEventListener('focusin', ({target}) => {
    for (const panel of document.querySelectorAll('.topmenu, .inbox')) {
      if (!isPopoverOpen(panel) || panel.contains(target)) continue;
      if (!target.closest(`[popovertarget="${panel.id}"]`)) panel.hidePopover();
    }
  });
}

initTopbar();
initSkipLink();
initPanelFocus();
