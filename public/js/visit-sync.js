'use strict';

/*
 * Mémoire des visites partagée entre navigateurs : fusion de deux mémoires et client du
 * Worker qui garde la copie distante. Aucun appel ne lève : chaque échec devient un
 * statut, pour que la page marche toujours avec sa mémoire locale. Chargé avant inbox.js.
 */

const SYNC_EVENT_LIMIT = 100;
const SYNC_TIMEOUT_MS = 3000;
const STATE_PATH = '/state';
const UNREADABLE = Symbol('unreadable');

/**
 * true si value a la forme d'une mémoire de visite : un snapshot et une liste d'événements.
 *
 * @param {*} value valeur lue du stockage ou reçue du Worker
 * @returns {boolean}
 */
function isVisitState(value) {
  return Boolean(value)
    && typeof value === 'object'
    && !Array.isArray(value)
    && Boolean(value.snapshot)
    && typeof value.snapshot === 'object'
    && Array.isArray(value.events);
}

/** Date de la visite qui a écrit state, 0 si elle n'est pas notée. */
function visitStamp(state) {
  return Number.isFinite(state.visitedAt) ? state.visitedAt : 0;
}

/**
 * Fusionne la mémoire locale et la mémoire distante sans rien perdre : la visite la plus
 * récente donne le snapshot et le non lu (à égalité, la locale), les événements des deux
 * s'unissent sans doublon, du plus récent, jusqu'à limit.
 *
 * @param {?Object} local mémoire du navigateur
 * @param {?Object} remote mémoire du Worker
 * @param {function(Object): string} identityOf identité d'un événement
 * @param {number} limit nombre maximal d'événements gardés
 * @returns {?Object} mémoire fusionnée, null si aucune des deux n'est lisible
 */
function mergeVisitStates(local, remote, identityOf, limit = SYNC_EVENT_LIMIT) {
  const first = isVisitState(local) ? local : null;
  const second = isVisitState(remote) ? remote : null;
  if (!first || !second) return first || second;
  const newest = visitStamp(second) > visitStamp(first) ? second : first;
  const known = new Set();
  const events = [...first.events, ...second.events]
    .filter(event => {
      const identity = identityOf(event);
      if (known.has(identity)) return false;
      known.add(identity);
      return true;
    })
    .sort((a, b) => (Number.isFinite(b.at) ? b.at : 0) - (Number.isFinite(a.at) ? a.at : 0))
    .slice(0, limit);
  const unread = Number.isInteger(newest.unread) ? Math.max(0, newest.unread) : 0;
  return {...newest, events, unread: Math.min(unread, events.length)};
}

/**
 * Appelle le Worker avec la clé en en-tête et un délai maximal.
 *
 * @param {{url: string, key: string, method: string, body: ?string, fetchFn: Function,
 *   timeoutMs: number}} call adresse du Worker, clé, méthode HTTP, corps JSON éventuel
 * @returns {Promise<{status: string}|{response: Object, body: *}>} status : « timeout »
 *   ou « unreachable » ; sinon la réponse et son JSON (UNREADABLE s'il est illisible)
 */
async function callWorker({url, key, method, body, fetchFn, timeoutMs}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const headers = {Authorization: `Bearer ${key}`};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  try {
    const response = await fetchFn(`${url}${STATE_PATH}`, {
      method,
      headers,
      body,
      credentials: 'omit',
      cache: 'no-store',
      signal: controller.signal,
    });
    const readable = method === 'GET' && response.ok && response.status !== 204;
    const parsed = readable ? await response.json().catch(() => UNREADABLE) : undefined;
    return {response, body: parsed};
  } catch (error) {
    return {status: error?.name === 'AbortError' ? 'timeout' : 'unreachable'};
  } finally {
    clearTimeout(timer);
  }
}

/** Statut d'un refus d'accès (clé absente de la liste ou fausse), ou null. */
function denial(response) {
  return [401, 403].includes(response.status) ? {status: 'unauthorized'} : null;
}

/**
 * Lit la mémoire distante.
 *
 * @param {{url: string, key: string, fetchFn: Function, timeoutMs: number}} options
 *   adresse du Worker, clé personnelle, fetch (celui de la page par défaut), délai
 * @returns {Promise<{status: string, state: ?Object}>} status : « ok » (state nul si la
 *   mémoire est vide), « no_key », « unauthorized », « unreachable », « timeout » ou
 *   « invalid »
 */
async function readRemote({url, key, fetchFn = fetch, timeoutMs = SYNC_TIMEOUT_MS}) {
  if (!key) return {status: 'no_key'};
  const reply = await callWorker({url, key, method: 'GET', fetchFn, timeoutMs});
  if (reply.status) return reply;
  const {response, body} = reply;
  const refused = denial(response);
  if (refused) return refused;
  if (response.status === 204) return {status: 'ok', state: null};
  if (!response.ok) return {status: 'unreachable'};
  if (body?.state === null) return {status: 'ok', state: null};
  return isVisitState(body?.state)
    ? {status: 'ok', state: body.state}
    : {status: 'invalid'};
}

/**
 * Écrit la mémoire distante.
 *
 * @param {{url: string, key: string, state: Object, fetchFn: Function,
 *   timeoutMs: number}} options comme readRemote, plus la mémoire à écrire
 * @returns {Promise<{status: string}>} status : « ok », « no_key », « unauthorized »,
 *   « too_large », « unreachable » ou « timeout »
 */
async function writeRemote({url, key, state, fetchFn = fetch, timeoutMs = SYNC_TIMEOUT_MS}) {
  if (!key) return {status: 'no_key'};
  const body = JSON.stringify(state);
  const reply = await callWorker({url, key, method: 'PUT', body, fetchFn, timeoutMs});
  if (reply.status) return reply;
  const {response} = reply;
  const refused = denial(response);
  if (refused) return refused;
  if (response.status === 413) return {status: 'too_large'};
  return {status: response.ok ? 'ok' : 'unreachable'};
}

if (typeof module !== 'undefined') {
  module.exports = {mergeVisitStates, readRemote, writeRemote, isVisitState};
}
