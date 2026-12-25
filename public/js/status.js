'use strict';

/*
 * Système : fenêtre de statut.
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

const API_SOURCE = t('source.api42');
/* Pseudo-titre : la raison de la liste des achievements de 42. */
const SCHOOL_TITLE_ID = 'achievements-42';
/* Sources dont rien n'a été lu : leur nombre de lignes ne s'affiche pas. */
const UNREAD_SOURCES = ['absent', 'unavailable'];
const PROJECTS_PER_PAGE = 5;

/**
 * Portée et condition d'un titre : le texte de l'état en français, pour un titre inconnu
 * ou une condition sans sa valeur ; sinon reconstruites d'après son identifiant, la
 * valeur ou le rang exigé se lisant dans la condition de l'état.
 *
 * @param {{id: string, scope: string, condition: string}} title titre de data.titles
 * @returns {{scope: string, condition: string}}
 */
function titleTexts(title) {
  const texts = {scope: title.scope, condition: title.condition};
  if (pageI18n.language === 'fr') return texts;
  if (title.id === 'answer_42') {
    const value = /\d+$/.exec(title.condition)?.[0];
    if (!value) return texts;
    return {scope: '42', condition: t('status_view.answer_42_condition', {value})};
  }
  if (title.id === 'answer_system') {
    const rank = /^rang (\S+)/.exec(title.condition)?.[1];
    if (!rank) return texts;
    return {
      scope: t('wheel.system'),
      condition: t('status_view.answer_system_condition', {rank}),
    };
  }
  return texts;
}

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
      el('span', {text: t('status_view.xp_amount', {xp: formatNumber(project.xp)})}),
      stated?.status === 'estimated' && statusTag(stated),
    );
  }
  const label = isMeasured(stated)
    ? t('status_view.xp_uncounted')
    : STATUS_LABELS[statusOf(stated)];
  return el('span', {
    className: 'project-missing',
    text: t('status_view.xp_missing', {
      label: capitalizeFirst(label),
      reason: reasonText(stated),
    }),
  });
}

/** Ligne d'un projet : son nom et son XP. */
function projectRow(project) {
  return el('li', {}, el('span', {text: project.name}), projectValue(project));
}

/** Écrit page dans le paramètre param de l'adresse, retiré à la page 1, sans nouveau rendu. */
function writePage(param, page) {
  const address = new URL(location.href);
  if (page > 1) address.searchParams.set(param, page);
  else address.searchParams.delete(param);
  history.replaceState(history.state, '', address.href);
}

/**
 * Pagination d'une liste de projets : remplit rows avec la page demandée et la change au
 * clic, sans recréer les boutons pour que le focus reste en place.
 *
 * @param {Object[]} projects projets triés, plus de PROJECTS_PER_PAGE
 * @param {HTMLElement} rows liste « ul » vide
 * @param {{title: string, pageParam: string}} block titre du niveau et paramètre
 *   d'adresse de sa page
 * @param {string|null} requested valeur de ce paramètre à l'ouverture, null s'il manque
 * @returns {HTMLElement} le « nav » : « Précédent », les pages, « Suivant » et le compte
 */
function projectPages(projects, rows, block, requested) {
  const sliceOf = page => pageSlice(projects.length, PROJECTS_PER_PAGE, page);
  let current = sliceOf(requested);
  const button = (options, target) => {
    const node = el(
      'button',
      {className: 'button', text: options.text, attrs: {type: 'button', ...options.attrs}},
    );
    node.addEventListener('click', () => {
      current = sliceOf(target());
      writePage(block.pageParam, current.page);
      show();
      // Le haut de la liste revient à l'écran s'il en était sorti.
      rows.scrollIntoView({block: 'nearest'});
      // Un bouton désactivé perd le focus : la page courante le reprend.
      if (node.disabled) numbers[current.page - 1].focus();
    });
    return node;
  };
  const previous = button(
    {text: t('status_view.page_previous')},
    () => current.page - 1,
  );
  const next = button({text: t('status_view.page_next')}, () => current.page + 1);
  const numbers = Array.from({length: current.pages}, (unused, index) => button(
    {
      text: String(index + 1),
      attrs: {'aria-label': t('status_view.page_number', {page: index + 1})},
    },
    () => index + 1,
  ));
  const count = el('p', {attrs: {'aria-live': 'polite'}});
  function show() {
    rows.replaceChildren(...projects.slice(current.start, current.end).map(projectRow));
    previous.disabled = current.page === 1;
    next.disabled = current.page === current.pages;
    numbers.forEach((node, index) => {
      if (index + 1 === current.page) node.setAttribute('aria-current', 'page');
      else node.removeAttribute('aria-current');
    });
    count.textContent = t('status_view.page_range', {
      first: current.start + 1,
      last: current.end,
      total: projects.length,
    });
  }
  show();
  if (requested !== null) writePage(block.pageParam, current.page);
  return el(
    'nav',
    {
      className: 'project-pages',
      attrs: {'aria-label': t('status_view.pages_label', {title: block.title})},
    },
    previous,
    numbers,
    next,
    count,
  );
}

/**
 * Liste déroulante de l'XP par projet, de la plus forte à la plus faible (les non chiffrés
 * en dernier), ou le texte emptyText si elle est vide ; un projet à 0 XP n'y figure pas.
 * Au-delà de PROJECTS_PER_PAGE projets, elle se pagine ; le paramètre d'adresse pageParam,
 * s'il est présent, la déplie à sa page.
 *
 * @param {{title: string, projects: Object[]|undefined, emptyText: string,
 *   pageParam: string}} block projects : projets ({name, xp, statedXp?}) ; emptyText :
 *   phrase complète
 * @returns {HTMLElement}
 */
function projectList(block) {
  const list = Array.isArray(block.projects)
    ? block.projects
      .filter(project => project.xp !== 0)
      .sort((first, second) => (second.xp ?? -1) - (first.xp ?? -1))
    : [];
  if (!list.length) return el('p', {className: 'empty', text: block.emptyText});
  // Lu avant la pagination, qui retire le paramètre d'une page 1.
  const requested = new URLSearchParams(location.search).get(block.pageParam);
  const paged = list.length > PROJECTS_PER_PAGE;
  const rows = el('ul', {}, !paged && list.map(projectRow));
  const details = el(
    'details',
    {className: 'projects'},
    el('summary', {text: t('status_view.projects_summary', {count: list.length})}),
    rows,
    paged && projectPages(list, rows, block, requested),
  );
  if (requested !== null) {
    details.open = true;
    if (!paged) writePage(block.pageParam, 1);
  }
  return details;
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
    el('span', {
      text: rank ? t('section.rank', {rank}) : t('status_view.rank_unmeasurable'),
    }),
    info(rule),
  );
}

/** Règle du rang du niveau 42 : tranches d'XP égales jusqu'à l'XP de la cible. */
function xpRankRule(levels) {
  const slice = levels.xpTarget / RANK_LADDER.length;
  if (!Number.isFinite(slice) || slice <= 0) {
    return t('status_view.xp_rule_missing');
  }
  const rule = t('status_view.xp_rule_slice', {xp: formatNumber(slice)});
  if (!Number.isFinite(levels.levelTarget)) return rule;
  const target = t('status_view.xp_rule_target', {
    level: levels.levelTarget,
    xp: formatNumber(levels.xpTarget),
  });
  return `${rule}\n${target}`;
}

/**
 * Bloc d'un niveau : rang, valeur, jauge vers la cible, total d'XP, XP par projet.
 *
 * @param {{title: string, level: Object, xp: Object, target: number, projects: Array,
 *   emptyText: string, pageParam: string, order: number, rank: string|null,
 *   rule: string}} block level et xp : valeurs statuées ; rank et rule : arguments de
 *   blockRank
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
    !aimed && el('p', {className: 'empty', text: t('status_view.no_target')}),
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
    over && el('p', {className: 'over-label', text: t('status_view.limit_exceeded')}),
    el(
      'p',
      {className: 'level-xp'},
      el('span', {text: t('status_view.total_xp')}),
      statedValue(
        xp,
        isMissing(xp) ? '' : t('status_view.xp_amount', {xp: formatNumber(xp.value)}),
      ),
    ),
    projectList(block),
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
  const {scope, condition} = titleTexts(title);
  return el(
    'li',
    {className: 'answer'},
    el(
      'p',
      {className: 'answer-name'},
      el('span', {className: 'answer-title', text: title.name}),
      el('span', {className: 'answer-scope', text: scope}),
    ),
    el('p', {className: 'answer-condition', text: capitalizeFirst(`${condition}.`)}),
    bar(progress.ratio, 'gold'),
    el(
      'p',
      {className: 'answer-figures'},
      el('span', {text: figures}),
      el('span', {
        text: obtainedWords(title.obtained) || t('status_view.obtention_unknown'),
      }),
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
      el('span', {
        className: 'answer-plain',
        text: t('status_view.title_of_scope', {
          name: title.name,
          scope: titleTexts(title).scope,
        }),
      }),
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
  let state = t('model.not_obtained');
  if (obtained) {
    state = item.obtainedOn
      ? t('status_view.obtained_on', {date: item.obtainedOn})
      : t('status_view.obtained_undated');
  } else if (obtained === null) {
    state = status === 'observed'
      ? t('status_view.obtention_unknown')
      : STATUS_LABELS[status];
  }
  if (obtained !== null && status === 'estimated') {
    state = t('status_view.estimated_state', {state});
  }
  const detail = text => text && el('span', {className: 'school-detail', text});
  const title = item.title && t(
    obtained ? 'status_view.title_obtained' : 'status_view.title_at_stake',
    {title: item.title},
  );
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
  const count = tn('status_view.school_won', won, {
    count: formatNumber(won),
    known: formatNumber(known),
  });
  const apart = tn('status_view.school_apart', unknown, {count: formatNumber(unknown)});
  return [
    known ? count : t('status_view.school_unmeasurable'),
    known && unknown ? apart : '',
    t('status_view.school_optional'),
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
  const count = formatNumber(items.length);
  let label = t('status_view.rest_not_obtained', {count});
  if (states.includes(null)) {
    label = t(
      states.includes(false)
        ? 'status_view.rest_both'
        : 'status_view.rest_unmeasurable',
      {count},
    );
  }
  const list = el('ul', {className: 'school'});
  const details = el(
    'details',
    {className: 'school-rest'},
    el('summary', {text: label}),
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
    text: t('status_view.incomplete', {reason: reasonText(completeness)}),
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
 * Contenu à déplier sous le texte label quand la page tient sur une colonne ; ouvert et
 * sans ce texte sinon (watchColumns).
 */
function columnFold(label, ...body) {
  const summary = el('summary', {text: label});
  const fold = el('details', {className: 'column-fold'}, summary, ...body);
  fold.open = true;
  return fold;
}

/**
 * À chaque changement de colonnes de grid : replie ou rouvre ses columnFold, et marque les
 * deux colonnes, où le troisième bloc de niveau prend toute la ligne.
 */
function watchColumns(grid) {
  let single = null;
  const fold = () => {
    const columns = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    grid.classList.toggle('has-two-columns', columns === 2);
    const now = columns === 1;
    if (now === single) return;
    single = now;
    for (const column of grid.querySelectorAll('.column-fold')) {
      column.open = !single;
      column.classList.toggle('is-foldable', single);
    }
  };
  // Au rendu suivant : déplier change la taille observée et l'observateur s'en plaindrait.
  new ResizeObserver(() => requestAnimationFrame(fold)).observe(grid);
}

/**
 * Bloc « Achievements de 42 » : data.achievements, les obtenus d'abord ; liste vide, la
 * raison du pseudo-titre s'il existe.
 */
function schoolWindow(data) {
  const list = Array.isArray(data.achievements) ? data.achievements : [];
  const completeness = data.achievementCompleteness;
  const note = incompleteNote(completeness);
  const options = {
    title: t('status_view.school_title'),
    className: 'school-window',
    order: 3,
  };
  if (!list.length) {
    const reasons = dataTitles(data, true);
    if (reasons.length) {
      const entries = el('ul', {className: 'answers'}, reasons.map(plainTitleEntry));
      return systemWindow(options, entries, note);
    }
    const text = completeness && !note ? t('status_view.school_empty') : NO_DATA;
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
    columnFold(
      t('status_view.school_show'),
      won.length > 0 && el('ul', {className: 'school'}, won.map(schoolRow)),
      rest.length > 0 && schoolRest(rest),
    ),
  );
}

/** Bloc « Achievements » : les titres, chiffrés ou avec leur raison. */
function achievementsWindow(data) {
  const titles = dataTitles(data, false);
  const options = {
    title: t('status_view.achievements_title'),
    className: 'achievements-window',
    order: 2,
  };
  if (!titles.length) return noDataWindow(options);
  const rank = ratioRank(answersRatio(titles) ?? NaN);
  const rule = t('status_view.achievements_rule');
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
 * @param {Object} data données de la page
 * @param {Object} levels data.levels
 * @returns {string} phrase complète
 */
function systemEmptyText(data, levels) {
  if (data.missingSections && !Array.isArray(data.projects)) {
    return t('status_view.projects_section_missing');
  }
  if (Array.isArray(levels.projectsSystem) && isMeasured(levels.systemLevel)) {
    return t('status_view.no_delivered_project');
  }
  return t('status_view.no_project', {reason: reasonText(levels.systemLevel)});
}

/** Ligne des sources de données : libellé et état de chacune. */
function sourcesLine(data) {
  const sources = Array.isArray(data.sources) ? data.sources : [];
  if (!sources.length) return null;
  const words = source => {
    // Un cache relu ne compte aucune ligne : rien à annoncer plutôt que « 0 ligne ».
    const read = !UNREAD_SOURCES.includes(source.status)
      && Number.isFinite(source.read)
      && !(source.status === 'cache' && source.read === 0);
    const details = [
      SOURCE_STATES[source.status] || t('status_view.source_unknown'),
      read && tn('status_view.lines', source.read),
      source.observed_at && t('status_view.observed_on', {
        date: frenchDate(source.observed_at),
      }),
    ];
    return `${source.label} (${details.filter(Boolean).join(', ')})`;
  };
  return el('p', {
    className: 'sources',
    text: t('status_view.sources', {list: sources.map(words).join(', ')}),
  });
}

/**
 * Affiche la fenêtre de statut, ou met seulement à jour la carte au premier plan si la
 * fenêtre est déjà affichée.
 *
 * @param {HTMLElement} root conteneur de la vue
 * @param {Object} data données de la page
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
    reason_code: levels.systemLevel.reason_code,
  });
  root.replaceChildren(el(
    'div',
    {className: 'status-view'},
    backLink('#/', t('section.back_to_wheel')),
    el('h2', {className: 'section-name', text: t('status_view.heading')}),
    el(
      'div',
      {className: 'status-grid'},
      levelWindow({
        title: t('wheel.level_42'),
        level: levels.level42,
        xp: levels.xp42,
        target: levels.levelTarget,
        projects: levels.projects42,
        emptyText: t('status_view.no_project_42', {
          reason: sourceReason(data.sources, API_SOURCE),
        }),
        pageParam: 'xp42',
        order: 0,
        rank: xpRank(levels),
        rule: xpRankRule(levels),
      }),
      levelWindow({
        title: t('status_view.system_level'),
        level: levels.systemLevel,
        xp: systemXp,
        target: levels.levelTarget,
        projects: levels.projectsSystem,
        emptyText: systemEmptyText(data, levels),
        pageParam: 'xpsys',
        order: 1,
        rank: averageRank(dataCards(data)),
        rule: t('status_view.system_rule'),
      }),
      achievementsWindow(data),
      schoolWindow(data),
      titlesWindow(data),
    ),
    sourcesLine(data),
    certDialog(),
  ));
  const grid = root.querySelector('.status-grid');
  if (grid && globalThis.ResizeObserver) watchColumns(grid);
  syncCertDialog(root, data, context, certId);
}
