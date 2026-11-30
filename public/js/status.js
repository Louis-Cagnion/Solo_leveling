'use strict';

/*
 * Maquette « Système » : fenêtre de statut.
 *
 * Deux blocs de niveau (42 et Système) avec leur jauge vers la cible, leur total d'XP et
 * la liste déroulante de l'XP par projet ; le bloc « Achievements » avec tous les titres ;
 * le bloc « Achievements de 42 », facultatifs, sur toute la largeur ; le bloc « Titres »
 * (certs.js). Chacun des trois premiers porte un rang et sa couleur : tranches d'XP égales
 * pour le niveau 42, moyenne des rangs des domaines pour le niveau Système, avancement
 * des titres chiffrés pour les achievements.
 * Une liste vide est remplacée par un texte qui dit pourquoi, un bloc sans donnée par
 * NO_DATA (wheel.js).
 */

const API_SOURCE = 'API de l\'intranet 42';
/* Pseudo-titre de l'instantané : la raison de la liste des achievements de 42. */
const SCHOOL_TITLE_ID = 'achievements-42';
/* Sources dont rien n'a été lu : leur nombre de lignes ne s'affiche pas. */
const UNREAD_SOURCES = ['absent', 'unavailable'];

/** Valeur statuée value suivie de son étiquette de statut, ou l'étiquette seule. */
function statedValue(value, text) {
  return el(
    'span',
    {className: 'stated'},
    !isMissing(value) && el('span', {className: 'stated-value', text}),
    statusTag(value, levelStatus(value)),
  );
}

/** Fenêtre d'une section sans donnée : même cadre au même emplacement, un seul texte. */
function noDataWindow(options) {
  return systemWindow(options, el('p', {className: 'empty', text: NO_DATA}));
}

/**
 * XP d'un projet : son total, étiqueté « estimé » s'il l'est ; sans total, son statut et
 * sa raison.
 *
 * @param {{xp: number|null, statedXp?: Object}} project xp et sa valeur statuée
 * @returns {HTMLElement}
 */
function projectValue(project) {
  const stated = project.statedXp;
  if (Number.isFinite(project.xp)) {
    return el(
      'span',
      {className: 'stated'},
      el('span', {text: `${formatNumber(project.xp)} XP`}),
      stated?.status === 'estimated' && statusTag(stated),
    );
  }
  const label = isMeasured(stated) ? 'non chiffré' : STATUS_LABELS[statusOf(stated)];
  return el('span', {
    className: 'project-missing',
    text: `${capitalizeFirst(label)} : ${reasonText(stated)}`,
  });
}

/**
 * Liste déroulante de l'XP par projet, de la plus forte à la plus faible (les non chiffrés
 * en dernier), ou le texte emptyText si elle est vide ; un projet à 0 XP n'y figure pas.
 *
 * @param {Object[]|undefined} projects projets ({name, xp, statedXp?})
 * @param {string} emptyText phrase complète
 * @returns {HTMLElement}
 */
function projectList(projects, emptyText) {
  const list = Array.isArray(projects)
    ? projects
      .filter(project => project.xp !== 0)
      .sort((first, second) => (second.xp ?? -1) - (first.xp ?? -1))
    : [];
  if (!list.length) return el('p', {className: 'empty', text: emptyText});
  return el(
    'details',
    {className: 'projects'},
    el('summary', {text: `XP par projet (${list.length})`}),
    el('ul', {}, list.map(project => el(
      'li',
      {},
      el('span', {text: project.name}),
      projectValue(project),
    ))),
  );
}

/**
 * Ligne du rang d'un bloc : insigne, rang en toutes lettres et sa règle en infobulle.
 *
 * @param {string|null} rank rang de RANK_LADDER, null s'il ne se mesure pas
 * @param {string} rule règle de calcul du rang, un sujet par ligne
 * @returns {HTMLElement}
 */
function blockRank(rank, rule) {
  return el(
    'p',
    {className: 'block-rank'},
    rankBadge(rank),
    el('span', {text: rank ? `Rang ${rank}` : 'Rang non mesurable'}),
    info(rule),
  );
}

/** Règle du rang du niveau 42 : tranches d'XP égales jusqu'à l'XP de la cible. */
function xpRankRule(levels) {
  const slice = levels.xpTarget / RANK_LADDER.length;
  if (!Number.isFinite(slice) || slice <= 0) {
    return 'L’XP du niveau cible manque dans les données : le rang ne se mesure pas.';
  }
  const target = Number.isFinite(levels.levelTarget)
    ? `\nLe niveau ${levels.levelTarget} vaut ${formatNumber(levels.xpTarget)} XP.`
    : '';
  return `Une tranche d’XP par rang, de E à Nation : ${formatNumber(slice)} XP chacune.`
    + target;
}

/**
 * Bloc d'un niveau : rang, valeur, jauge vers la cible, total d'XP, XP par projet.
 *
 * @param {{title: string, level: Object, xp: Object, target: number, projects: Array,
 *   emptyText: string, order: number, rank: string|null, rule: string}} block level
 *   et xp : valeurs statuées ; rank et rule : arguments de blockRank
 * @returns {HTMLElement} cadre rompu si le niveau dépasse target, électrisé sinon ;
 *   noDataWindow sans niveau, XP ni projet
 */
function levelWindow(block) {
  const {level, xp, target} = block;
  const options = {title: block.title, className: 'level-window', order: block.order};
  if (!level && !xp && !block.projects?.length) return noDataWindow(options);
  const known = !isMissing(level);
  const tone = rankTone(block.rank);
  const aimed = Number.isFinite(target);
  const over = known && aimed && level.value > target;
  const frame = systemWindow(
    {...options, tone},
    blockRank(block.rank, block.rule),
    el('p', {className: 'level-figure'}, statedValue(
      level,
      known ? formatNumber(level.value, 2) : '',
    )),
    !aimed && el('p', {className: 'empty', text: 'Niveau cible : aucune donnée disponible.'}),
    known && aimed && el(
      'div',
      {className: 'level-goal'},
      bar(levelRatio(level.value, target), tone),
      el(
        'p',
        {},
        `${formatNumber(level.value, 2)} / `,
        over ? brokenLimit(formatNumber(target)) : formatNumber(target),
      ),
    ),
    over && el('p', {className: 'over-label', text: 'Limite du Système dépassée'}),
    el(
      'p',
      {className: 'level-xp'},
      el('span', {text: 'Total d’XP'}),
      statedValue(xp, isMissing(xp) ? '' : `${formatNumber(xp.value)} XP`),
    ),
    projectList(block.projects, block.emptyText),
  );
  if (over) breakLimit(frame);
  else chargeWindow(frame, block.rank);
  return frame;
}

/** Entrée d'un titre à progression chiffrée : nom, condition, jauge dorée, obtention. */
function answerEntry(title) {
  const progress = titleProgress(title);
  const digits = Number.isInteger(title.target) && Number.isInteger(progress.value) ? 0 : 2;
  const figures = `${formatNumber(progress.value, digits)} / ${formatNumber(title.target)}`;
  return el(
    'li',
    {className: 'answer'},
    el(
      'p',
      {className: 'answer-name'},
      el('span', {className: 'answer-title', text: title.name}),
      el('span', {className: 'answer-scope', text: title.scope}),
    ),
    el('p', {className: 'answer-condition', text: capitalizeFirst(`${title.condition}.`)}),
    bar(progress.ratio, 'gold'),
    el(
      'p',
      {className: 'answer-figures'},
      el('span', {text: figures}),
      el('span', {text: obtainedWords(title.obtained) || 'obtention inconnue'}),
      statusTag(title.progress),
    ),
  );
}

/** Entrée d'un titre sans progression chiffrée : statut, raison, obtention si connue. */
function plainTitleEntry(title) {
  const obtained = obtainedWords(title.obtained);
  return el(
    'li',
    {className: 'answer'},
    el(
      'p',
      {className: 'answer-name'},
      el('span', {className: 'answer-plain', text: `${title.name} de ${title.scope}`}),
      statusTag(title.progress),
    ),
    el('p', {
      className: 'answer-condition',
      text: capitalizeFirst(`${reasonText(title.progress)}.`),
    }),
    obtained && el('p', {
      className: 'answer-condition',
      text: capitalizeFirst(`${obtained}.`),
    }),
  );
}

/** true ou false si l'obtention de l'achievement item est mesurée, null sinon. */
function schoolObtained(item) {
  const stated = item.statedObtained;
  if (!stated) return Boolean(item.obtained);
  return isMeasured(stated) && typeof stated.value === 'boolean' ? stated.value : null;
}

/** Ligne d'un achievement de 42 : nom, obtention, raison, description et titre donné. */
function schoolRow(item) {
  const obtained = schoolObtained(item);
  const status = item.statedObtained ? statusOf(item.statedObtained) : 'observed';
  let state = 'non obtenu';
  if (obtained) {
    state = item.obtainedOn ? `obtenu le ${item.obtainedOn}` : 'obtenu, date inconnue';
  } else if (obtained === null) {
    state = status === 'observed' ? 'obtention inconnue' : STATUS_LABELS[status];
  }
  if (obtained !== null && status === 'estimated') state += ' (estimé)';
  const detail = text => text && el('span', {className: 'school-detail', text});
  const title = item.title
    && `${obtained ? 'Titre obtenu' : 'Titre à la clé'} : ${item.title}`;
  return el(
    'li',
    {attrs: {'data-obtained': {true: 'yes', false: 'no', null: 'unknown'}[obtained]}},
    el('span', {className: 'school-name', text: item.name}),
    el('span', {className: 'school-state', text: state}),
    status !== 'observed'
      && detail(capitalizeFirst(`${reasonText(item.statedObtained)}.`)),
    detail(item.description),
    title && el('span', {className: 'school-title', text: title}),
  );
}

/**
 * Compte des achievements dont l'obtention est mesurée, les autres comptés à part.
 *
 * @param {Array<boolean|null>} states résultats de schoolObtained, liste non vide
 * @returns {string}
 */
function schoolCountText(states) {
  const known = states.filter(state => state !== null).length;
  const won = states.filter(Boolean).length;
  const unknown = states.length - known;
  const count = `${formatNumber(won)} ${won > 1 ? 'obtenus' : 'obtenu'} sur `
    + `${formatNumber(known)}.`;
  const apart = `${formatNumber(unknown)} non mesurable${unknown > 1 ? 's' : ''}, hors `
    + 'de ce compte.';
  return [
    known ? count : 'Aucun achievement mesurable.',
    known && unknown ? apart : '',
    'Facultatifs : ils ne comptent dans aucun rang.',
  ].filter(Boolean).join(' ');
}

/**
 * Liste repliée des achievements non obtenus ou non mesurables, remplie à sa première
 * ouverture pour ne pas créer des milliers de nœuds d'avance.
 *
 * @param {Object[]} items achievements, liste non vide
 * @returns {HTMLElement}
 */
function schoolRest(items) {
  const states = items.map(schoolObtained);
  const kinds = [
    states.includes(false) && 'non obtenus',
    states.includes(null) && 'non mesurables',
  ];
  const label = capitalizeFirst(kinds.filter(Boolean).join(' et '));
  const list = el('ul', {className: 'school'});
  const details = el(
    'details',
    {className: 'school-rest'},
    el('summary', {text: `${label} (${formatNumber(items.length)})`}),
    list,
  );
  details.addEventListener('toggle', () => {
    if (details.open && !list.children.length) list.append(...items.map(schoolRow));
  });
  return details;
}

/** Phrase qui dit pourquoi la liste des achievements est incomplète, sinon null. */
function incompleteNote(completeness) {
  if (!completeness || (isMeasured(completeness) && completeness.value === true)) {
    return null;
  }
  return el('p', {
    className: 'school-count',
    text: `Liste incomplète : ${reasonText(completeness)}.`,
  });
}

/**
 * Titres de data.titles : le pseudo-titre des achievements de 42 si school, les autres
 * sinon.
 */
function dataTitles(data, school) {
  const titles = Array.isArray(data.titles) ? data.titles : [];
  return titles.filter(title => (title?.id === SCHOOL_TITLE_ID) === school);
}

/**
 * Bloc « Achievements de 42 » : data.achievements, les obtenus d'abord ; liste vide, la
 * raison du pseudo-titre s'il existe.
 */
function schoolWindow(data) {
  const list = Array.isArray(data.achievements) ? data.achievements : [];
  const completeness = data.achievementCompleteness;
  const note = incompleteNote(completeness);
  const options = {title: 'Achievements de 42', className: 'school-window', order: 3};
  if (!list.length) {
    const reasons = dataTitles(data, true);
    if (reasons.length) {
      const entries = el('ul', {className: 'answers'}, reasons.map(plainTitleEntry));
      return systemWindow(options, entries, note);
    }
    const text = completeness && !note ? 'Aucun achievement de 42 listé.' : NO_DATA;
    return systemWindow(options, el('p', {className: 'empty', text}), note);
  }
  const states = list.map(schoolObtained);
  // Les plus récents d'abord (date ISO), les non datés en dernier dans leur ordre.
  const won = list
    .filter((item, index) => states[index])
    .sort((first, second) => (second.obtained_on || '')
      .localeCompare(first.obtained_on || ''));
  const rest = list.filter((item, index) => !states[index]);
  return systemWindow(
    options,
    el('p', {className: 'school-count', text: schoolCountText(states)}),
    note,
    won.length > 0 && el('ul', {className: 'school'}, won.map(schoolRow)),
    rest.length > 0 && schoolRest(rest),
  );
}

/** Bloc « Achievements » : les titres, chiffrés ou avec leur raison. */
function achievementsWindow(data) {
  const titles = dataTitles(data, false);
  const options = {title: 'Achievements', className: 'achievements-window', order: 2};
  if (!titles.length) return noDataWindow(options);
  const rank = ratioRank(answersRatio(titles) ?? NaN);
  const rule = 'Une tranche par rang sur l’avancement des « I AM THE ANSWER », à parts '
    + 'égales.\nLes achievements de 42 ne comptent pas dans ce rang.';
  const entry = title => (
    titleProgress(title) ? answerEntry(title) : plainTitleEntry(title)
  );
  const frame = systemWindow(
    {...options, tone: rankTone(rank)},
    blockRank(rank, rule),
    el('ul', {className: 'answers'}, titles.map(entry)),
  );
  chargeWindow(frame, rank);
  return frame;
}

/**
 * Texte de la liste vide des projets du niveau Système : « Aucun projet livré » seulement
 * pour une liste lue et un niveau mesuré, sinon la section absente ou la raison du niveau.
 *
 * @param {Object} data objet window.SYSTEME
 * @param {Object} levels data.levels
 * @returns {string} phrase complète
 */
function systemEmptyText(data, levels) {
  if (data.missingSections && !Array.isArray(data.projects)) {
    return 'Section « projects » absente de l\'état : aucun projet à lister.';
  }
  if (Array.isArray(levels.projectsSystem) && isMeasured(levels.systemLevel)) {
    return 'Aucun projet livré à lister.';
  }
  return `Aucun projet à lister : ${reasonText(levels.systemLevel)}.`;
}

/** Ligne des sources de données : libellé et état de chacune. */
function sourcesLine(data) {
  const sources = Array.isArray(data.sources) ? data.sources : [];
  if (!sources.length) return null;
  const words = source => {
    const read = !UNREAD_SOURCES.includes(source.status) && Number.isFinite(source.read);
    const details = [
      SOURCE_STATES[source.status] || 'état inconnu',
      read && `${source.read} ligne${source.read > 1 ? 's' : ''}`,
      source.observed_at && `observé au ${frenchDate(source.observed_at)}`,
    ];
    return `${source.label} (${details.filter(Boolean).join(', ')})`;
  };
  return el('p', {
    className: 'sources',
    text: `Sources : ${sources.map(words).join(', ')}.`,
  });
}

/**
 * Affiche la fenêtre de statut, ou met seulement à jour la carte au premier plan si la
 * fenêtre est déjà affichée.
 *
 * @param {HTMLElement} root conteneur de la vue
 * @param {Object} data objet window.SYSTEME
 * @param {string} [certId] certification dont la carte s'ouvre au premier plan
 */
function renderStatus(root, data, certId) {
  const context = statusCertContext(data);
  if (root.querySelector('.status-view')) {
    syncCertDialog(root, data, context, certId);
    return;
  }
  const levels = data.levels || {};
  const systemXp = levels.systemXp || (levels.systemLevel && {
    value: null,
    status: 'unmeasurable',
    reason: levels.systemLevel.reason,
  });
  root.replaceChildren(el(
    'div',
    {className: 'status-view'},
    backLink('#/', 'Retour à la roue'),
    el('h2', {className: 'section-name', text: 'Statut'}),
    el(
      'div',
      {className: 'status-grid'},
      levelWindow({
        title: 'Niveau 42',
        level: levels.level42,
        xp: levels.xp42,
        target: levels.levelTarget,
        projects: levels.projects42,
        emptyText: 'Aucun projet 42 à lister : '
          + `${sourceReason(data.sources, API_SOURCE)}.`,
        order: 0,
        rank: xpRank(levels),
        rule: xpRankRule(levels),
      }),
      levelWindow({
        title: 'Niveau Système',
        level: levels.systemLevel,
        xp: systemXp,
        target: levels.levelTarget,
        projects: levels.projectsSystem,
        emptyText: systemEmptyText(data, levels),
        order: 1,
        rank: averageRank(dataCards(data)),
        rule: 'Moyenne des rangs des domaines de la roue, arrondie au rang le plus '
          + 'proche.\nE vaut 1, Nation vaut 7, un domaine sans rang vaut 0.',
      }),
      achievementsWindow(data),
      schoolWindow(data),
      titlesWindow(data),
    ),
    sourcesLine(data),
    certDialog(),
  ));
  syncCertDialog(root, data, context, certId);
}
