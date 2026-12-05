'use strict';

/*
 * Pilotage de la synchronisation des visites : clé personnelle gardée dans le navigateur,
 * client du Worker qui sérialise ses écritures, et réconciliation de la mémoire locale avec
 * la mémoire distante avant une visite. Aucun appel ne lève : la page marche toujours avec
 * sa mémoire locale. Chargé après visit-sync.js, avant inbox.js.
 */

const SYNC_KEY_NAME = 'progression-system:sync-key';
const SYNC_KEY_FORMAT = /^[A-Za-z0-9_-]{20,128}$/;

const VISIT_SYNC = globalThis.mergeVisitStates ? globalThis : require('./visit-sync.js');

/** true si text est une clé : 20 à 128 caractères parmi lettres, chiffres, _ et -. */
function isValidSyncKey(text) {
  return typeof text === 'string' && SYNC_KEY_FORMAT.test(text);
}

/**
 * Clé de synchronisation gardée sous SYNC_KEY_NAME ; une clé mal formée n'est ni écrite
 * ni lue.
 *
 * @param {function(): Storage} storage rend le stockage (appelé à chaque accès, car son
 *   accès peut lever)
 * @returns {{get: function(): ?string, set: function(string): boolean,
 *   clear: function(): boolean}} set et clear rendent faux si le stockage refuse
 */
function syncKeyStore(storage = () => localStorage) {
  return {
    get() {
      try {
        const key = storage().getItem(SYNC_KEY_NAME);
        return isValidSyncKey(key) ? key : null;
      } catch {
        return null;
      }
    },
    set(key) {
      if (!isValidSyncKey(key)) return false;
      try {
        storage().setItem(SYNC_KEY_NAME, key);
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      try {
        storage().removeItem(SYNC_KEY_NAME);
        return true;
      } catch {
        return false;
      }
    },
  };
}

/**
 * Client du Worker pour une page : lit la mémoire distante, écrit en arrière-plan, une
 * écriture à la fois et dans l'ordre. Une écriture n'a lieu que sous la clé avec laquelle
 * la dernière lecture a réussi : sans cette lecture, elle écraserait peut-être une mémoire
 * plus récente d'un autre navigateur.
 *
 * @param {{url: string, keyStore: Object, fetchFn: Function, timeoutMs: number}} options
 *   adresse du Worker (vide : inactif), résultat de syncKeyStore, fetch, délai maximal
 * @returns {{keys: Object, configured: function(): boolean, enabled: function(): boolean,
 *   status: function(): string, onStatus:
 *   function(function(string)), read: function(): Promise<Object>, push:
 *   function(Object): Promise<{status: string}>}} status : « idle » avant tout appel,
 *   puis le statut du dernier (cf. readRemote et writeRemote) ; push rend « skipped » sans
 *   écrire s'il n'y a pas de lecture réussie sous la clé courante
 */
function createSync({url, keyStore, fetchFn = globalThis.fetch, timeoutMs}) {
  const listeners = [];
  let status = 'idle';
  let queue = Promise.resolve();
  let trustedKey = null;
  const note = next => {
    status = next;
    for (const listener of listeners) listener(next);
  };
  const send = async state => {
    const key = keyStore.get();
    if (!key || key !== trustedKey) return {status: 'skipped'};
    const result = await VISIT_SYNC.writeRemote({url, key, state, fetchFn, timeoutMs});
    if (result.status === 'unauthorized') trustedKey = null;
    note(result.status);
    return result;
  };
  return {
    keys: keyStore,
    configured: () => Boolean(url),
    enabled: () => Boolean(url) && Boolean(keyStore.get()),
    status: () => status,
    onStatus: listener => listeners.push(listener),
    async read() {
      const key = keyStore.get() ?? '';
      const result = await VISIT_SYNC.readRemote({url, key, fetchFn, timeoutMs});
      trustedKey = result.status === 'ok' ? key : null;
      note(result.status);
      return result;
    },
    push(state) {
      const run = queue.then(() => send(state));
      queue = run.catch(() => {});
      return run;
    },
  };
}

/**
 * Prépare une visite avec la mémoire distante : la lit (délai maximal du client), la fusionne
 * à la mémoire locale, enregistre la visite, puis écrit le résultat au Worker en arrière-plan.
 * Lecture sans succès : la visite se fait avec la seule mémoire locale et rien n'est écrit.
 *
 * @param {{store: Object, sync: Object, cleanState: function(?Object): ?Object,
 *   identityOf: function(Object): string, record: function(): Object}} options mémoire
 *   locale (read, write), client de createSync, filtre qui ne garde d'une mémoire que ses
 *   événements affichables, identité d'un événement, enregistrement de la visite
 * @returns {Promise<{status: string, visit: Object}>} statut de la lecture, résultat de record
 */
async function reconcileVisit({store, sync, cleanState, identityOf, record}) {
  const remote = await sync.read();
  if (remote.status === 'ok' && remote.state) {
    const merged = VISIT_SYNC.mergeVisitStates(
      cleanState(store.read().state),
      cleanState(remote.state),
      identityOf,
    );
    if (merged) store.write(merged);
  }
  const visit = record();
  const {state} = store.read();
  if (remote.status === 'ok' && visit.available && state) sync.push(state);
  return {status: remote.status, visit};
}

if (typeof module !== 'undefined') {
  module.exports = {createSync, isValidSyncKey, reconcileVisit, syncKeyStore};
}
