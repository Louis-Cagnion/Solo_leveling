'use strict';

/* Projette window.SYSTEM_STATE (schéma Python) vers le modèle des deux pages. */
const adaptState = (() => {
  /* Sous Node, model.js fournit le traducteur que la page charge avant ce script. */
  const {t, language} = typeof module !== 'undefined'
    ? require('./model.js').pageI18n
    : pageI18n;
  const tierCodes = {
    débutant: 'beginner',
    intermédiaire: 'intermediate',
    avancé: 'advanced',
    transcendée: 'transcended',
  };
  const sourceLabels = {
    cards: 'cartes/*.md',
    notions: 'notions.md',
    relations: 'relations.csv',
    events: 'evenements.csv',
    states: 'etats.csv',
    attestations: 'attestations.csv',
    history: t('source.history'),
    projects: 'projets.csv',
    professor: t('source.professor'),
    api42: t('source.api42'),
    xp_table: t('source.xp_table'),
  };
  const stateCodes = {
    découverte: 'discovered',
    'en cours': 'in-progress',
    comprise: 'understood',
    appliquée: 'applied',
    retenue: 'retained',
    transférée: 'transferred',
    transcendée: 'transcended',
    'non rencontrée': 'unmet',
  };
  const linkKinds = {
    prerequis: {
      label: t('link.prerequisite.label'),
      outgoing: t('link.prerequisite.outgoing'),
      incoming: t('link.prerequisite.incoming'),
    },
    transfert: {
      label: t('link.transfer.label'),
      outgoing: t('link.transfer.outgoing'),
      incoming: t('link.transfer.incoming'),
    },
    complementaire: {
      label: t('link.complementary.label'),
      outgoing: t('link.complementary.both'),
      incoming: t('link.complementary.both'),
    },
    instance_de: {
      label: t('link.instance.label'),
      outgoing: t('link.instance.outgoing'),
      incoming: t('link.instance.incoming'),
    },
    analogue: {
      label: t('link.analogous.label'),
      outgoing: t('link.analogous.both'),
      incoming: t('link.analogous.both'),
    },
  };
  const linkStatuses = [
    {code: 'demonstrated', label: t('link_status.demonstrated')},
    {code: 'recognized', label: t('link_status.recognized')},
    {code: 'theoretical', label: t('link_status.theoretical')},
  ];
  const linkStatusCodes = {
    demontree: 'demonstrated',
    reconnue: 'recognized',
    theorique: 'theoretical',
  };
  const sectionChecks = {
    cards: Array.isArray,
    notions: record,
    relations: Array.isArray,
    rules: record,
  };

  function record(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function records(value) {
    return Array.isArray(value) ? value.filter(record) : [];
  }

  function labels(value) {
    return Array.isArray(value) ? value.filter(label => typeof label === 'string') : [];
  }

  function labelFor(table, key) {
    return Object.hasOwn(table, key) ? table[key] : key;
  }

  /**
   * Noms de l'entité names (A27), lus en anglais seulement.
   *
   * @param {{en?: Object<string, string>}|undefined} names entité names de l'état
   * @returns {function(string, *): *} (identifiant, repli) -> libellé anglais, ou le
   *   repli français s'il manque ou est vide
   */
  function localNames(names) {
    const english = language === 'en' && record(names?.en) ? names.en : {};
    return (id, fallback) => {
      const label = Object.hasOwn(english, id) ? english[id] : null;
      return typeof label === 'string' && label.trim() ? label : fallback;
    };
  }

  /** Formate les dates ISO pour les vues qui trient sur le format français. */
  function displayDate(value) {
    if (typeof value !== 'string') return null;
    const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    return date ? `${date[3]}/${date[2]}/${date[1]}` : value;
  }

  function measuredNumber(stated) {
    const measured = stated?.status === 'observed' || stated?.status === 'estimated';
    return measured && Number.isFinite(stated.value) ? stated.value : null;
  }

  /** Garde chaque projet, XP nulle si non chiffrée, statut et raison dans statedXp. */
  function projectXp(projects, field, measured) {
    return projects.map(project => ({
      ...project,
      xp: measured(project[field]),
      statedXp: project[field],
    }));
  }

  /** Seule l'XP estimée d'un projet Système livré se chiffre. */
  function estimatedNumber(stated) {
    return stated?.status === 'estimated' && Number.isFinite(stated.value)
      ? stated.value
      : null;
  }

  function capitalized(label) {
    return typeof label === 'string' && label
      ? label[0].toLocaleUpperCase('fr') + label.slice(1)
      : label;
  }

  function adaptRank(rank) {
    return record(rank) && rank.value === 'none' ? {...rank, value: null} : rank;
  }

  function adaptLevels(state) {
    return {
      level42: state.level42?.level,
      xp42: state.level42?.xp,
      xpTarget: measuredNumber(state.level42?.target_xp),
      levelTarget: state.rules?.target_level,
      systemLevel: state.system?.level,
      systemXp: state.system?.xp,
      calibration: state.system?.calibration,
      projects42: projectXp(records(state.level42?.projects), 'xp', measuredNumber),
      projectsSystem: projectXp(
        records(state.projects).filter(project => project.status === 'livré'),
        'xp',
        estimatedNumber,
      ),
    };
  }

  /** Couverture d'une carte : mesurées et total par palier, null si le champ manque. */
  function adaptCoverage(coverage) {
    if (!record(coverage)) return null;
    return {
      tiers: records(coverage.tiers).map(tier => ({
        name: tier.name,
        code: labelFor(tierCodes, tier.name),
        measured: tier.measured,
        total: tier.total,
      })),
    };
  }

  /** Preuves détenues d'une notion, datées en jj/mm/aaaa ; liste vide si le champ manque. */
  function adaptProofs(proofs) {
    return records(proofs).map(proof => ({
      kind: proof.kind,
      source: proof.source,
      date: displayDate(proof.date),
    }));
  }

  function adaptCards(cards, named) {
    return records(cards).map(card => ({
      ...card,
      name: named(card.id, card.name),
      rank: adaptRank(card.rank),
      nextRank: card.next_rank,
      benchReports: card.bench_reports ?? [],
      coverage: adaptCoverage(card.coverage),
      evaluated: card.evaluated === true,
      tiers: records(card.tiers).map(tier => ({
        ...tier,
        code: labelFor(tierCodes, tier.name),
        label: capitalized(named(tier.name, tier.name)),
      })),
      certifications: records(card.certifications).map(certification => ({
        ...certification,
        label: named(certification.code, certification.code),
        obtainedOn: displayDate(certification.obtained_on),
      })),
    }));
  }

  /*
   * Une section au nom d'une carte suit sa traduction (le réseau les apparie), une section
   * hors carte la sienne.
   */
  function adaptNotions(notions, cards, named) {
    const sections = new Map(
      records(cards).map(card => [card.name, named(card.id, card.name)]),
    );
    const entries = record(notions) ? Object.entries(notions) : [];
    return Object.fromEntries(entries.filter(([, notion]) => record(notion)).map(
      ([id, notion]) => [id, {
        ...notion,
        label: named(id, notion.label),
        section: sections.get(notion.section) ?? named(notion.section, notion.section),
        state: notion.state?.value,
        statedState: notion.state,
        lastPractice: displayDate(notion.last_practice),
        proofs: adaptProofs(notion.proofs),
      }],
    ));
  }

  function adaptSources(sources) {
    return records(sources).map(source => ({
      ...source,
      label: labelFor(sourceLabels, source.name),
      read: source.lines_read,
      rejected: source.lines_rejected,
    }));
  }

  /* En français, la traduction d'achievements-fr.js si elle existe et n'est pas vide. */
  function achievementDescription({id, description}) {
    const text = language === 'fr' ? globalThis.ACHIEVEMENTS_FR?.[id] : undefined;
    return typeof text === 'string' && text.trim() ? text : description;
  }

  function adaptAchievements(achievements) {
    return records(achievements?.items).map(item => ({
      ...item,
      description: achievementDescription(item),
      obtained: item.obtained?.value === true,
      statedObtained: item.obtained,
      obtainedOn: displayDate(item.obtained_on),
    }));
  }

  function adaptRelations(relations) {
    return records(relations).map(relation => ({
      ...relation,
      status: labelFor(linkStatusCodes, relation.status),
    }));
  }

  /** Sections absentes ou d'un type inattendu, que les pages signalent. */
  function missingSections(state) {
    return Object.entries(sectionChecks)
      .filter(([name, check]) => !check(state[name]))
      .map(([name]) => name);
  }

  /** Un état absent, vide ou d’un schéma inconnu a un résultat distinct. */
  return function adaptState(state) {
    if (!record(state)) return {data: null, error: {code: 'unreadable-state'}};
    const empty = Object.keys(state).length === 0;
    const version = state.meta?.schema_version;
    if (!empty && version !== 1) {
      return {data: null, error: {code: 'unsupported-schema', version}};
    }
    const proofOrder = labels(state.rules?.proof_order);
    const excludedStates = labels(state.rules?.excluded_states);
    const named = localNames(state.names);
    const cards = adaptCards(state.cards, named);
    const notions = adaptNotions(state.notions, state.cards, named);
    const relations = empty || Array.isArray(state.relations)
      ? adaptRelations(state.relations)
      : undefined;
    const states = [...new Set([...proofOrder, ...excludedStates, 'non rencontrée'])]
      .map(label => ({label, code: labelFor(stateCodes, label)}));
    return {
      data: {
        ...state,
        levels: adaptLevels(state),
        sources: adaptSources(state.sources),
        cards,
        notions,
        relations,
        missingSections: missingSections(state),
        empty: cards.length === 0
          && Object.keys(notions).length === 0
          && !relations?.length,
        titles: records(state.titles),
        achievements: adaptAchievements(state.achievements),
        achievementCompleteness: state.achievements?.complete,
        states,
        proofOrder,
        rankDThreshold: state.rules?.rank_d_threshold,
        certThreshold: state.rules?.cert_threshold,
        linkKinds,
        linkStatuses,
      },
      error: null,
    };
  };
})();

if (typeof module !== 'undefined') {
  module.exports = {adaptState};
}
