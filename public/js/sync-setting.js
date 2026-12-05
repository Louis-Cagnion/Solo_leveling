'use strict';

/*
 * Réglage « Synchronisation » de la boîte d'événements : la clé personnelle se colle une
 * fois par navigateur, jamais affichée, et un texte dit l'état du service (cause et issue).
 * Les choix de texte sont purs (testés sous Node) ; le DOM n'est touché que par syncSetting.
 * Chargé après dom.js et sync-control.js, avant inbox.js.
 */

const RETRYABLE_STATUSES = ['unreachable', 'timeout', 'invalid'];
const MESSAGE_STATUSES = [
  'idle', 'ok', 'unauthorized', 'unreachable', 'timeout', 'invalid', 'too_large', 'checking',
];

/** Clé du texte qui décrit status ; sans clé enregistrée, toujours « désactivée ». */
function syncStatusKey(status, hasKey) {
  if (!hasKey || status === 'no_key') return 'sync.status.off';
  return `sync.status.${MESSAGE_STATUSES.includes(status) ? status : 'idle'}`;
}

/** Clé du mot résumé (désactivée, active, à vérifier) affiché à côté du titre. */
function syncStateKey(status, hasKey) {
  if (!hasKey) return 'sync.state.off';
  return status === 'ok' ? 'sync.state.ok' : 'sync.state.check';
}

/** true si une panne de status peut passer d'elle-même : le bouton « Réessayer » s'affiche. */
function canRetry(status, hasKey) {
  return hasKey && RETRYABLE_STATUSES.includes(status);
}

/**
 * Construit le réglage, à poser une fois dans le panneau de la boîte.
 *
 * @param {{sync: Object, join: function(): Promise}} options client de createSync (statut,
 *   clé), et fonction qui lit la mémoire distante, la fusionne à la locale et l'affiche
 * @returns {HTMLDetailsElement} réglage replié, avec son formulaire et son texte d'état
 */
function syncSetting({sync, join}) {
  const {keys} = sync;
  let busy = false;
  let notice = null;
  const input = el('input', {
    className: 'sync-input',
    attrs: {
      id: 'sync-key',
      type: 'password',
      autocomplete: 'off',
      spellcheck: 'false',
      autocapitalize: 'off',
    },
  });
  const save = el('button', {
    className: 'button',
    text: t('sync.save'),
    attrs: {type: 'submit'},
  });
  const remove = el('button', {
    className: 'button',
    text: t('sync.remove'),
    attrs: {type: 'button'},
  });
  const retry = el('button', {
    className: 'button',
    text: t('sync.retry'),
    attrs: {type: 'button'},
  });
  const state = el('span', {className: 'sync-state'});
  const message = el('p', {className: 'sync-status', attrs: {role: 'status'}});
  const paint = () => {
    const hasKey = Boolean(keys.get());
    const status = busy ? 'checking' : sync.status();
    state.textContent = t(syncStateKey(status, hasKey));
    message.textContent = t(notice ?? syncStatusKey(status, hasKey));
    remove.hidden = !hasKey;
    retry.hidden = !canRetry(status, hasKey);
    save.disabled = busy;
  };
  const run = async () => {
    busy = true;
    paint();
    try {
      await join();
    } finally {
      busy = false;
      paint();
    }
  };
  const form = el(
    'form',
    {className: 'sync-form'},
    el('label', {className: 'sync-label', text: t('sync.label'), attrs: {for: 'sync-key'}}),
    input,
    el('div', {className: 'sync-actions'}, save, remove, retry),
  );
  form.addEventListener('submit', event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!isValidSyncKey(text)) notice = 'sync.malformed';
    else if (!keys.set(text)) notice = 'sync.storage_refused';
    else notice = null;
    if (notice) {
      paint();
      return;
    }
    input.value = '';
    run();
  });
  remove.addEventListener('click', () => {
    keys.clear();
    notice = null;
    paint();
  });
  retry.addEventListener('click', run);
  sync.onStatus(paint);
  paint();
  return el(
    'details',
    {className: 'sync-setting'},
    el('summary', {className: 'sync-summary'}, el('span', {text: t('sync.title')}), state),
    el(
      'div',
      {className: 'sync-body'},
      form,
      el('p', {className: 'sync-hint', text: t('sync.hint')}),
      message,
    ),
  );
}

if (typeof module !== 'undefined') {
  module.exports = {canRetry, syncStateKey, syncStatusKey};
}
