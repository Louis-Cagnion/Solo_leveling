'use strict';

/*
 * Page en deux langues (A27) : choix de la langue, textes des dictionnaires
 * strings-fr.js et strings-en.js, remplissage des éléments data-i18n et
 * data-i18n-label, et boutons de choix « .lang-switch ». Dans la page, pose window.I18N,
 * window.t et window.tn ; sous Node, exporte les fonctions par module.exports.
 */

(() => {
  const LANGUAGES = ['fr', 'en'];
  const DEFAULT_LANGUAGE = 'fr';
  const STORAGE_KEY = 'progression-system:lang';

  /** Langue mémorisée, ou null sans stockage ou si sa lecture lève. */
  function storedLanguage(storage) {
    try {
      return storage?.getItem(STORAGE_KEY) ?? null;
    } catch {
      return null;
    }
  }

  /** Mémorise la langue ; sans stockage, « ?lang= » la porte seul. */
  function rememberLanguage(storage, language) {
    try {
      storage?.setItem(STORAGE_KEY, language);
    } catch {
      /* Stockage refusé (navigation privée, quota) : le choix reste dans l'adresse. */
    }
  }

  /**
   * Langue de la page : « ?lang= », sinon la langue mémorisée, sinon le français.
   * Une valeur hors de LANGUAGES est ignorée.
   *
   * chooseLanguage({search: '?lang=en', storage: null}) -> 'en'
   *
   * @param {{search: string, storage: ?Storage}} sources
   * @returns {string} « fr » ou « en »
   */
  function chooseLanguage({search, storage}) {
    const asked = new URLSearchParams(search).get('lang');
    if (LANGUAGES.includes(asked)) return asked;
    const stored = storedLanguage(storage);
    return LANGUAGES.includes(stored) ? stored : DEFAULT_LANGUAGE;
  }

  /**
   * Traducteur d'une langue ; une clé absente se replie sur le français, puis sur la clé.
   *
   * @param {string} language « fr » ou « en »
   * @param {Object<string, Object<string, string>>} dictionaries un objet plat par langue
   * @returns {{t: Function, tn: Function, language: string}} t(key, params) remplit les
   *   « {nom} » ; tn(key, count, params) choisit « key.one » ou « key.other » et
   *   fournit « {count} »
   */
  function createTranslator(language, dictionaries) {
    const plurals = new Intl.PluralRules(language);
    const found = (code, key) => (
      Object.hasOwn(dictionaries[code] ?? {}, key) ? dictionaries[code][key] : undefined
    );
    const t = (key, params = {}) => {
      const text = found(language, key) ?? found(DEFAULT_LANGUAGE, key) ?? key;
      return text.replace(/\{(\w+)\}/g, (mark, name) => (
        Object.hasOwn(params, name) ? String(params[name]) : mark
      ));
    };
    const tn = (key, count, params = {}) => {
      const form = plurals.select(count) === 'one' ? 'one' : 'other';
      return t(`${key}.${form}`, {count, ...params});
    };
    return {t, tn, language};
  }

  /**
   * Remplit le texte des éléments data-i18n et l'aria-label des éléments
   * data-i18n-label sous root.
   *
   * @param {ParentNode} root document ou élément à traduire
   * @param {{t: Function}} translator résultat de createTranslator
   */
  function translatePage(root, translator) {
    for (const node of root.querySelectorAll('[data-i18n], [data-i18n-label]')) {
      const {i18n, i18nLabel} = node.dataset;
      if (i18n) node.textContent = translator.t(i18n);
      if (i18nLabel) node.setAttribute('aria-label', translator.t(i18nLabel));
    }
  }

  /**
   * Ajoute « ?lang= » aux liens vers une autre page quand l'adresse le porte, pour que la
   * langue d'un lien partagé ne se perde pas au premier changement de page.
   *
   * @param {ParentNode} root document ou élément dont les liens « .html » sont complétés
   * @param {string} search partie « ?... » de l'adresse courante
   */
  function carryLanguage(root, search) {
    const asked = new URLSearchParams(search).get('lang');
    if (!LANGUAGES.includes(asked)) return;
    for (const link of root.querySelectorAll('a[href$=".html"]')) {
      link.setAttribute('href', `${link.getAttribute('href')}?lang=${asked}`);
    }
  }

  /**
   * Montre le choix de langue et branche ses boutons data-lang : la langue cliquée est
   * mémorisée puis, si elle diffère, la même adresse est rechargée avec son « ?lang= ».
   *
   * @param {HTMLElement} group élément « .lang-switch », caché dans le HTML
   * @param {string} current langue de la page
   */
  function initLanguageSwitch(group, current) {
    for (const button of group.querySelectorAll('[data-lang]')) {
      const chosen = button.dataset.lang;
      button.setAttribute('aria-pressed', String(chosen === current));
      button.addEventListener('click', () => {
        rememberLanguage(pageStorage(), chosen);
        if (chosen === current) return;
        const address = new URL(location.href);
        address.searchParams.set('lang', chosen);
        location.replace(address.href);
      });
    }
    group.hidden = false;
  }

  /** localStorage, ou null quand le navigateur en refuse l'accès. */
  function pageStorage() {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  }

  if (typeof module !== 'undefined') {
    module.exports = {carryLanguage, chooseLanguage, createTranslator, translatePage};
  }

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const language = chooseLanguage({search: location.search, storage: pageStorage()});
    const translator = createTranslator(
      language,
      {fr: window.STRINGS_FR, en: window.STRINGS_EN},
    );
    window.I18N = translator;
    window.t = translator.t;
    window.tn = translator.tn;
    document.documentElement.lang = language;
    translatePage(document, translator);
    carryLanguage(document, location.search);
    const group = document.querySelector('.lang-switch');
    if (group) initLanguageSwitch(group, language);
  }
})();
