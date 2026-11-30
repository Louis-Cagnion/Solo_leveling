'use strict';

/* Projette window.SYSTEM_STATE (schéma Python) vers le modèle des deux pages. */
const adaptState = (() => {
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
    history: 'Historique IA',
    projects: 'projets.csv',
    professor: 'Suivi de /professor',
    api42: "API de l'intranet 42",
    xp_table: 'Table d’XP',
  };
  const stateCodes = {
    découverte: 'discovered',
    'en cours': 'in-progress',
    comprise: 'understood',
    appliquée: 'applied',
    retenue: 'retained',
    transférée: 'transferred',
    transcendée: 'transcended',
    déclarée: 'declared',
    'non rencontrée': 'unmet',
  };
  const linkKinds = {
    prerequis: {
      label: 'prérequis',
      outgoing: 'prérequis de',
      incoming: 'a pour prérequis',
    },
    transfert: {
      label: 'transfert',
      outgoing: 'se transfère vers',
      incoming: 'reçoit un transfert de',
    },
    complementaire: {
      label: 'complémentaire',
      outgoing: 'complémentaire de',
      incoming: 'complémentaire de',
    },
    instance_de: {
      label: 'instance de',
      outgoing: 'instance de',
      incoming: 'a pour instance',
    },
    analogue: {
      label: 'analogue',
      outgoing: 'analogue à',
      incoming: 'analogue à',
    },
  };
  const linkStatuses = [
    {code: 'demonstrated', label: 'démontrée'},
    {code: 'recognized', label: 'reconnue'},
    {code: 'theoretical', label: 'théorique'},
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
      projects42: projectXp(records(state.level42?.projects), 'base_xp', measuredNumber),
      projectsSystem: projectXp(
        records(state.projects).filter(project => project.status === 'livré'),
        'xp',
        estimatedNumber,
      ),
    };
  }

  function adaptCards(cards) {
    return records(cards).map(card => ({
      ...card,
      rank: adaptRank(card.rank),
      nextRank: card.next_rank,
      tiers: records(card.tiers).map(tier => ({
        ...tier,
        code: labelFor(tierCodes, tier.name),
        label: capitalized(tier.name),
      })),
      certifications: records(card.certifications).map(certification => ({
        ...certification,
        label: certification.code,
        obtainedOn: displayDate(certification.obtained_on),
      })),
    }));
  }

  function adaptNotions(notions) {
    const entries = record(notions) ? Object.entries(notions) : [];
    return Object.fromEntries(entries.filter(([, notion]) => record(notion)).map(
      ([id, notion]) => [id, {
        ...notion,
        state: notion.state?.value,
        statedState: notion.state,
        objective: notion.goal,
        lastPractice: displayDate(notion.last_practice),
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

  function adaptAchievements(achievements) {
    return records(achievements?.items).map(item => ({
      ...item,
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
    const cards = adaptCards(state.cards);
    const notions = adaptNotions(state.notions);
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
