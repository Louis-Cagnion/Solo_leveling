'use strict';

/* Choisit la source des données : l'état local en local, l'état publié en ligne. */
const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Script de données à lire selon l'adresse de la page.
 *
 * @param {{protocol: string, hostname: string}} where adresse de la page
 * @returns {string} '../data/state.js' en local, 'state.js' sinon
 */
function dataScriptFor(where) {
  const local = where.protocol === 'file:' || localHosts.has(where.hostname);
  return local ? '../data/state.js' : 'state.js';
}

/**
 * Insère le script de l'état, attend son chargement ou son échec, puis appelle start
 * avec l'état adapté (adaptState).
 *
 * @param {Function} start reçoit {data, error}
 */
function loadPageData(start) {
  const finish = () => start(adaptState(window.SYSTEM_STATE));
  const script = document.createElement('script');
  script.src = dataScriptFor(location);
  script.addEventListener('load', finish);
  script.addEventListener('error', finish);
  document.head.append(script);
}

if (typeof module !== 'undefined') {
  module.exports = {dataScriptFor};
}
