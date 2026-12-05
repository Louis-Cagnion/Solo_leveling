/*
 * Worker de la mémoire des visites : garde, pour un seul visiteur, la copie distante de la
 * mémoire de la boîte « Événements », lue et écrite par la page (public/js/visit-sync.js).
 *
 * GET /state rend {state}, PUT /state remplace la mémoire (204). Chaque appel porte
 * « Authorization: Bearer <clé> » ; la clé est le secret SYNC_KEY, jamais écrite dans le
 * code ni dans une réponse. Origines permises : ALLOWED_ORIGINS, séparées par des virgules.
 * Stockage : le KV VISITS, une seule entrée.
 */

const STATE_NAME = 'visit-state';
const STATE_PATH = '/state';
const MAX_BODY_BYTES = 512 * 1024;
const MAX_EVENTS = 100;
const ALLOWED_METHODS = 'GET, PUT, OPTIONS';
const BEARER = 'Bearer ';

const encoder = new TextEncoder();

/** true si value est un objet JSON simple (ni null, ni liste). */
function isRecord(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/** Réponse JSON {error: code}, ou vide si code est nul, avec ses en-têtes. */
function reply(status, headers, body = null) {
  const init = {status, headers: new Headers(headers)};
  init.headers.set('Cache-Control', 'no-store');
  init.headers.set('X-Content-Type-Options', 'nosniff');
  if (body === null) return new Response(null, init);
  init.headers.set('Content-Type', 'application/json');
  return new Response(JSON.stringify(body), init);
}

/** En-têtes CORS pour origin ; sans l'autorisation d'origine si elle n'est pas permise. */
function corsHeaders(origin, allowed) {
  const headers = {Vary: 'Origin'};
  if (origin && allowed.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Methods'] = ALLOWED_METHODS;
    headers['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
    headers['Access-Control-Max-Age'] = '600';
  }
  return headers;
}

async function digest(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)));
}

/** Compare deux textes en temps constant (empreintes SHA-256 de même longueur). */
async function sameSecret(given, expected) {
  const [left, right] = await Promise.all([digest(given), digest(expected)]);
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left[index] ^ right[index];
  }
  return difference === 0;
}

/** true si la requête porte « Authorization: Bearer <clé> » avec la clé attendue. */
async function isAuthorized(request, secret) {
  const header = request.headers.get('Authorization') ?? '';
  if (!header.startsWith(BEARER)) return false;
  return sameSecret(header.slice(BEARER.length), secret);
}

/**
 * Valide une mémoire reçue et n'en garde que les champs connus.
 *
 * @param {*} value JSON reçu
 * @returns {{state: Object}|{status: number, error: string}} la mémoire à écrire, ou le refus
 */
function checkState(value) {
  if (!isRecord(value) || !isRecord(value.snapshot) || !Array.isArray(value.events)) {
    return {status: 400, error: 'invalid_state'};
  }
  if (value.events.length > MAX_EVENTS) return {status: 413, error: 'too_many_events'};
  const {unread, visitedAt} = value;
  const unreadOk = unread === undefined || (Number.isInteger(unread) && unread >= 0);
  const stampOk = visitedAt === undefined || Number.isFinite(visitedAt);
  if (!value.events.every(isRecord) || !unreadOk || !stampOk) {
    return {status: 400, error: 'invalid_state'};
  }
  const state = {snapshot: value.snapshot, events: value.events};
  if (unread !== undefined) state.unread = unread;
  if (visitedAt !== undefined) state.visitedAt = visitedAt;
  return {state};
}

async function readState(env, headers) {
  const text = await env.VISITS.get(STATE_NAME);
  if (text === null) return reply(200, headers, {state: null});
  try {
    return reply(200, headers, {state: JSON.parse(text)});
  } catch {
    console.error('sync: mémoire stockée illisible');
    return reply(500, headers, {error: 'corrupt_state'});
  }
}

async function writeState(request, env, headers) {
  const declared = Number(request.headers.get('Content-Length') ?? 0);
  if (declared > MAX_BODY_BYTES) return reply(413, headers, {error: 'too_large'});
  const text = await request.text();
  if (encoder.encode(text).length > MAX_BODY_BYTES) {
    return reply(413, headers, {error: 'too_large'});
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return reply(400, headers, {error: 'invalid_json'});
  }
  const checked = checkState(parsed);
  if (!checked.state) return reply(checked.status, headers, {error: checked.error});
  await env.VISITS.put(STATE_NAME, JSON.stringify(checked.state));
  return reply(204, headers);
}

/** Traite une requête : adresse, origine, configuration, méthode, clé, puis accès au KV. */
async function handle(request, env) {
  const allowed = String(env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);
  const origin = request.headers.get('Origin');
  const headers = corsHeaders(origin, allowed);
  if (new URL(request.url).pathname !== STATE_PATH) {
    return reply(404, headers, {error: 'not_found'});
  }
  if (origin && !headers['Access-Control-Allow-Origin']) {
    return reply(403, headers, {error: 'origin_refused'});
  }
  if (request.method === 'OPTIONS') return reply(204, headers);
  if (!env.SYNC_KEY || !env.VISITS) {
    console.error('sync: configuration incomplète (SYNC_KEY ou VISITS)');
    return reply(503, headers, {error: 'not_configured'});
  }
  if (!['GET', 'PUT'].includes(request.method)) {
    return reply(405, {...headers, Allow: ALLOWED_METHODS}, {error: 'method_not_allowed'});
  }
  if (!await isAuthorized(request, env.SYNC_KEY)) {
    return reply(401, headers, {error: 'unauthorized'});
  }
  return request.method === 'GET'
    ? readState(env, headers)
    : writeState(request, env, headers);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      console.error(`sync: échec de stockage (${error?.name ?? 'inconnu'})`);
      return reply(503, {}, {error: 'storage_unavailable'});
    }
  },
};
