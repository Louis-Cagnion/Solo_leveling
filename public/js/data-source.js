'use strict';

/* Choisit la source des données : l'état local en local, l'instantané public en ligne. */
const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
const localScript = '../data/state.js';

/**
 * Script de données à lire selon l'adresse de la page.
 *
 * @param {{protocol: string, hostname: string}} where adresse de la page
 * @returns {string} '../data/state.js' en local, 'data.js' sinon
 */
function dataScriptFor(where) {
  const local = where.protocol === 'file:' || localHosts.has(where.hostname);
  return local ? localScript : 'data.js';
}

/**
 * Données des pages : l'état local adapté, sans repli sur l'instantané, ou l'instantané
 * tel quel en ligne.
 *
 * @param {Object} win objet global qui porte SYSTEM_STATE ou SYSTEME
 * @param {{protocol: string, hostname: string}} where adresse de la page
 * @param {Function} adapt adaptateur de l'état local (adaptState)
 * @returns {{data: ?Object, error: ?Object}}
 */
function pageData(win, where, adapt) {
  if (dataScriptFor(where) === localScript) return adapt(win.SYSTEM_STATE);
  const snapshot = win.SYSTEME;
  const readable = snapshot !== null && typeof snapshot === 'object'
    && !Array.isArray(snapshot);
  return readable
    ? {data: snapshot, error: null}
    : {data: null, error: {code: 'unreadable-state'}};
}

/**
 * Charge les données puis appelle start avec le résultat de pageData ; en local, insère
 * le script de l'état et attend son chargement ou son échec.
 *
 * @param {Function} start reçoit {data, error}
 */
function loadPageData(start) {
  const finish = () => start(pageData(window, location, adaptState));
  if (dataScriptFor(location) !== localScript) {
    finish();
    return;
  }
  const script = document.createElement('script');
  script.src = localScript;
  script.addEventListener('load', finish);
  script.addEventListener('error', finish);
  document.head.append(script);
}

if (typeof module !== 'undefined') {
  module.exports = {dataScriptFor, pageData};
}
