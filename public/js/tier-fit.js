'use strict';

/*
 * Paliers de même taille, version téléphone seulement (PHONE_QUERY) : sur la page d'un
 * domaine, la plus petite des fenêtres de palier fixe la taille de toutes les autres ; une
 * fenêtre plus grande montre ses notions page par page, la pagination comprise dans cette
 * taille. Au-dessus, les fenêtres gardent leur taille naturelle. Le calcul pur
 * (pageRanges, smallestHeight, pageOf) est testé sous Node ; fitTierWindows lit la mise en
 * page réelle et se refait quand la largeur change. Utilise writePage (status.js) à l'appel.
 * Chargé avant section.js.
 */

const TIER_ROW = 'li.notion';
const PHONE_QUERY = '(max-width: 620px)';

/**
 * Découpe des lignes mesurées en pages qui tiennent chacune dans room pixels.
 *
 * @param {{top: number, height: number}[]} rows lignes dans l'ordre, top compté depuis le haut
 *   de la liste
 * @param {number} room hauteur disponible pour une page ; invalide ou nulle : une ligne
 *   par page
 * @returns {{start: number, end: number}[]} pages (début compris, fin exclue), une ligne
 *   au moins chacune ; vide s'il n'y a aucune ligne
 */
function pageRanges(rows, room) {
  const limit = Number.isFinite(room) && room > 0 ? room : 0;
  const pages = [];
  let start = 0;
  rows.forEach((row, index) => {
    const extent = row.top + row.height - rows[start].top;
    if (index > start && extent > limit) {
      pages.push({start, end: index});
      start = index;
    }
  });
  if (rows.length) pages.push({start, end: rows.length});
  return pages;
}

/** Plus petite des hauteurs strictement positives, null s'il n'y en a aucune. */
function smallestHeight(heights) {
  const valid = heights.filter(height => Number.isFinite(height) && height > 0);
  return valid.length ? Math.min(...valid) : null;
}

/**
 * Index (depuis 0) de la page demandée par l'adresse.
 *
 * @param {?string} requested numéro de page, depuis 1 ; tout autre texte vaut la première
 * @param {number} pages nombre de pages
 * @returns {number} index ramené entre 0 et pages - 1
 */
function pageOf(requested, pages) {
  const asked = /^\d+$/.test(requested) ? Number(requested) : 1;
  return Math.min(pages, Math.max(1, asked)) - 1;
}

/** Ligne mesurée d'une notion : position et hauteur dans sa liste. */
function measureRow(item) {
  return {top: item.offsetTop, height: item.offsetHeight};
}

/** Remet une fenêtre de palier à sa taille naturelle : toutes ses notions, sans pagination. */
function resetTierWindow(win) {
  win.style.height = '';
  win.querySelector('.notion-pager')?.remove();
  for (const item of win.querySelectorAll(TIER_ROW)) item.hidden = false;
}

/**
 * Pagination d'une fenêtre de palier : « Précédent », « Suivant » et le compte des
 * notions montrées. Le focus passe sur l'autre bouton quand celui qui l'a reçu se désactive.
 *
 * @param {{pages: {start: number, end: number}[], items: HTMLElement[], title: string,
 *   param: string, requested: ?string}} options pages à montrer, notions, nom du palier,
 *   paramètre d'adresse de sa page et sa valeur à l'ouverture
 * @returns {HTMLElement} le « nav »
 */
function tierPager({pages, items, title, param, requested}) {
  let current = pageOf(requested, pages.length);
  const count = el('span', {className: 'notion-pager-count'});
  const button = (key, step) => {
    const node = el('button', {className: 'button', text: t(key), attrs: {type: 'button'}});
    node.addEventListener('click', () => {
      current += step;
      show();
      if (node.disabled) (step < 0 ? next : previous).focus();
    });
    return node;
  };
  const previous = button('section.page_previous', -1);
  const next = button('section.page_next', 1);
  const show = () => {
    const {start, end} = pages[current];
    items.forEach((item, index) => {
      item.hidden = index < start || index >= end;
    });
    previous.disabled = current === 0;
    next.disabled = current === pages.length - 1;
    count.textContent = t(
      'section.page_range',
      {from: start + 1, to: end, total: items.length},
    );
    if (param) writePage(param, current + 1);
  };
  show();
  return el(
    'nav',
    {className: 'notion-pager', attrs: {'aria-label': t('section.pager_label', {title})}},
    previous,
    next,
    el('span', {className: 'notion-pager-live', attrs: {'aria-live': 'polite'}}, count),
  );
}

/** Place prise sous la liste par une pagination (hauteur et marge), mesurée sur un essai. */
function pagerSpace(win, items, title) {
  const probe = tierPager({
    pages: [{start: 0, end: items.length}],
    items,
    title,
    param: '',
    requested: null,
  });
  win.append(probe);
  const margin = parseFloat(getComputedStyle(probe).marginTop) || 0;
  const space = probe.offsetHeight + margin;
  probe.remove();
  for (const item of items) item.hidden = false;
  return space;
}

/**
 * Donne la même taille aux fenêtres de palier de grid : celle de la plus petite, les
 * fenêtres plus grandes se paginent.
 *
 * @param {HTMLElement} grid conteneur « .tiers » de la page d'un domaine
 * @param {string} cardId identifiant du domaine, pour les paramètres d'adresse
 */
function fitTierWindows(grid, cardId) {
  const wins = [...grid.querySelectorAll('.tier-window')];
  const search = new URLSearchParams(location.search);
  wins.forEach(resetTierWindow);
  const listed = wins.filter(win => win.querySelector('.notions'));
  const target = smallestHeight(listed.map(win => win.offsetHeight));
  if (listed.length < 2 || target === null) return;
  const measured = wins.map(win => {
    const list = win.querySelector('.notions');
    return {
      win,
      list,
      natural: win.offsetHeight,
      chrome: list ? win.offsetHeight - list.offsetHeight : 0,
      items: list ? [...list.querySelectorAll(TIER_ROW)] : [],
    };
  });
  for (const entry of measured) {
    entry.rows = entry.items.map(measureRow);
  }
  for (const {win, natural, chrome, items, rows} of measured) {
    const title = win.querySelector('.window-title')?.textContent ?? '';
    const tier = win.dataset.tier ?? title;
    if (natural > target && items.length) {
      const room = target - chrome - pagerSpace(win, items, title);
      const pages = pageRanges(rows, room);
      win.style.height = `${target}px`;
      win.append(tierPager({
        pages,
        items,
        title,
        param: `page-${cardId}-${tier}`,
        requested: search.get(`page-${cardId}-${tier}`),
      }));
    } else {
      win.style.height = `${target}px`;
    }
  }
}

/**
 * Fait tenir les fenêtres de palier à jour : sur téléphone, elles s'égalisent au rendu, quand
 * la largeur de grid change (les notions se replient autrement) et quand les polices sont
 * chargées ; au-dessus, elles reprennent leur taille naturelle.
 */
function watchTierWindows(grid, cardId) {
  const phone = matchMedia(PHONE_QUERY);
  let width = -1;
  const refit = () => {
    width = grid.clientWidth;
    if (phone.matches) fitTierWindows(grid, cardId);
    else grid.querySelectorAll('.tier-window').forEach(resetTierWindow);
  };
  new ResizeObserver(() => {
    if (grid.clientWidth !== width) refit();
  }).observe(grid);
  phone.addEventListener('change', refit);
  document.fonts?.ready.then(refit);
}

if (typeof module !== 'undefined') {
  module.exports = {pageRanges, smallestHeight, pageOf};
}
