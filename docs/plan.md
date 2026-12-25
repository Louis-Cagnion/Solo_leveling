# Plan : interface de progression

Plan du projet décrit dans `docs/specification.md`, en suivant la chaîne en 8 étapes de `/best-practice`. Conformément au §12 de la spécification, aucune maquette ni implémentation ne démarre avant la validation des neuf points de la phase P1.

## Phases

| Phase | Contenu | Étape de la chaîne | Validation de Louis |
|---|---|---|---|
| P0 Recherche | Données `/professor`, système officiel de 42, mécaniques transposables | 1 | non |
| P1 Décisions | Les neuf points du §12, un par un | 1 | oui, point par point |
| P2 Conception | Modèle de données, règles de calcul, architecture | 2 | non |
| P3 Plan d'implémentation | Sous-tâches, fichiers, critères de réussite | 3 | oui |
| P4 Maquette | Opus `xhigh`, skill `impeccable`, rendu montré dans Chrome (§11) | avant 4 | oui, rendu visuel |
| W Vitrine | Maquette publiée sur GitHub Pages avec un instantané des données (`docs/design/vitrine.md`), avant la V1 | 4 à 8 | oui, rendu visuel |
| P5 V1 puis pré-mortem | Tests, réalisation, revue, correction, finalisation, publication | 4 à 8 | tests sur les données |

## Cadrage (étape 1)

### Risques

- **Doublon avec `/professor`** (§9) : l'interface lit les données de `/professor`, elle n'en collecte aucune de son côté. Tout manque se corrige dans `/professor`.
- **Niveaux arbitraires** (§2) : sans preuve suffisante, un score ment. Chaque valeur affichée porte un statut : observé, estimé ou insuffisant.
- **Calibration sur 42 non vérifiée** (§7.1) : la formule d'XP, la courbe des niveaux et la place du niveau 25 dans le cursus restent à établir sur des sources officielles.
- **Double comptage** (§6.1) : un même projet ou une même compétence ne doit pas rapporter deux fois de l'XP sans justification.
- **Autonomie surestimée** (§8) : ce qui a été réalisé avec l'IA n'est pas une preuve d'autonomie. `historique-ia.csv` distingue déjà `louis`, `mixte`, `ia` et `lecture`.
- **Gadget plutôt qu'outil** (§12.1) : un tableau de bord motivant, mais qui n'aide à aucune décision d'apprentissage, ne justifie pas le projet.
- **Propriété intellectuelle** : on s'inspire des mécaniques et de l'ambiance (fenêtres « Système », rangs E à S, titres), sans reprendre de logo, d'illustration, de police ni de visuel officiel de *Solo Leveling*.
- **Confidentialité** : le suivi mentionne des projets professionnels anonymisés, et le site publié est public. Les données publiées passent le contrôle de confidentialité du dépôt des commandes avant chaque push (ligne 2 de « Restrictions et secours », `docs/design/vitrine.md`).
- **AI Act** : il s'agit d'une auto-évaluation personnelle, sans décision sur un tiers, donc d'un risque minimal. Le niveau serait à revoir si les scores servaient un jour à un recrutement.

### Informations manquantes

- La table officielle de l'XP par niveau et l'XP par projet : seule l'API de l'intranet les donne, avec l'accès de Louis (`docs/research/42-system.md`).
- Le lieu d'exécution : tranché au point 8 (synchronisation locale, site publié sur GitHub Pages).

### Questions à trancher en P1 (§12, points tranchés 9/9)

1. Pertinence et valeur ajoutée pour l'apprentissage.
2. Fonctionnalités prioritaires et superflues.
3. Données de `/professor` à exploiter et améliorations nécessaires.
4. Critères d'évaluation des compétences et des projets.
5. Fonctionnement de l'expérience, des niveaux et des rangs.
6. Calibration par rapport au cursus de 42.
7. Conditions de déblocage de « I AM THE ANSWER » et des autres titres.
8. Architecture technique et modalités d'intégration (local ou déployé, pile, lecture des données).
9. Modalités de la maquette (Opus `xhigh`, `impeccable`).

### Décisions de P1

- **Point 1, rôle de l'interface** (Louis, 11/11/2026) : un tableau de bord gamifié dans l'esprit de *Solo Leveling*, pour voir où en est la progression. C'est un affichage des compétences, pas un outil de recommandation.
- **Point 2, contenu de la V1** (Louis, 11/11/2026) : XP, rangs, titres et trajectoire vers le niveau 25, ainsi que le réseau de compétences. Ce réseau s'appuie sur les paliers des cartes (débutant, intermédiaire, avancé, transcendée) et sur leurs certifications associées. Les statistiques détaillées du §2 et les recommandations du §5 sont hors de la V1.
- **Point 3, sources de l'XP** (Louis, 11/11/2026) : l'XP, le niveau et les projets de 42 viennent de l'API de l'intranet, et les projets perso et pro de `/professor`. Si l'API est trop limitée, les règles de calcul et les données générales de 42 (table XP, XP par projet) servent à recalculer. Les achievements du profil 42, obtenus et non obtenus, s'intègrent s'il est possible de les lire (feuille P0.4).
- **Point 6, niveau affiché** (Louis, 11/11/2026) : deux jauges. Le niveau 42 officiel s'affiche tel quel. Le niveau « Système » compte toutes les sources, et sa courbe est calée pour atteindre 25 en même temps que le niveau 42.
- **Point 5, rangs d'un domaine** (Louis, 11/11/2026, tableau confirmé) : le rang se lit sur la carte du domaine.

  | Rang | Condition |
  |---|---|
  | E | une notion de la carte commencée |
  | D | palier débutant validé |
  | C | palier intermédiaire validé |
  | B | moitié du palier avancé validée |
  | A | palier avancé validé |
  | S | palier transcendée validé |
  | Nation | certifications de la carte obtenues ; S suffit si la carte n'en a aucune |
- **Point 4, XP d'un projet perso ou pro** (Louis, 11/11/2026) : le projet rapporte l'XP du projet 42 de taille et de difficulté proches. Cette XP baisse avec la part de l'IA, d'après la colonne `auteur` de `historique-ia.csv` (par exemple 100 % pour `louis`, 50 % pour `mixte`, 0 % pour `ia`, taux à fixer en P2).
- **Point 7, « I AM THE ANSWER »** (Louis, 11/11/2026) : deux titres distincts. La version 42 se débloque au niveau 42 officiel 25 ; c'est un écart assumé au §7.2, qui voulait des preuves en plus du seuil. La version « Système » se débloque avec le rang S sur toutes les cartes, quel que soit leur nombre.
- **Point 8, architecture** (Louis, 11/11/2026) : l'interface tourne en local, sur la machine de Louis. C'est une page en HTML, CSS et JS sans framework, alimentée par un script de synchronisation qui lit `/professor` et l'API 42 et produit le fichier de données affiché. Le secret OAuth reste hors de Git.
- **Point 8 amendé, publication** (Louis, 21/11/2026) : le site est publié sur GitHub Pages depuis ce dépôt, rendu public le 20/11/2026, pour Louis seul et sur ordinateur ; vitrine d'abord avec un instantané des données, puis la V1, puis le pré-mortem (A31 de `docs/design/implementation.md`, décisions détaillées dans `docs/design/vitrine.md`).
- **Point 9, maquette** (Louis, 11/11/2026) : un agent Opus en effort `xhigh` la construit avec le skill `impeccable`, puis le moniteur la montre dans Chrome.
- **Données réelles** (Louis, 11/11/2026) : la lecture seule du suivi de `/professor` est autorisée pour les maquettes et les tests sur données réelles de P5 ; l'API 42 attend son consentement.

## Arbre (phases closes 6/7)

Statuts : [ ] à faire, [~] en cours, [x] faite, [v] validée, [!] bloquée
Reprise (moniteur Sonnet/high au moins, jamais Fable ; consigne de Louis du 15/11/2026) : activer `/best-practice`, lire `todo.md` puis cet arbre, et reprendre à « Prochaine feuille prête ». Feuilles à garder en Opus/high, revue comprise : T4 (OAuth), T7 (calibration), T11 (page), W8 (revue de la vitrine).
Ordre (Louis, 21/11/2026) : W (vitrine, close), puis P5 à partir de T2.a2, puis PM (pré-mortem). Louis, 22/11/2026 : objectif du jour, la connexion de ses données : T2, puis T3 (lecteurs de `/professor`), puis T4 (API 42, achievements), avant T5 ; la connexion réelle de T4 (consentement et `.env`) reste à faire par lui.
Prochaine feuille prête : aucune (pré-mortem fait le 25/12/2026). Restes qui demandent Louis : `todo.md`. Choix de Louis du 30/11/2026 : publication quand la V1 est terminée ; projets perso et pro comptés seulement s'ils sont codés sans IA, hors école, sans donnée sensible ni interne ; aucune certification à ce jour.
Moniteur : opus 5.5/high jusqu'à P3 ; depuis P4.7 : fable 5.2, effort par défaut de la session (aucun réglage pour ce modèle dans `settings.json`), session choisie par Louis ; plan de la vitrine : opus 5.5/high ; à partir de W1 : sonnet 5.5/high recommandé ; agents en sonnet ou opus seulement

- W [nœud] : vitrine sur GitHub Pages, en ligne depuis le 21/11/2026 (`docs/design/vitrine.md`) ; point de contrôle W12 validé : 15 lignes de « Restrictions et secours » tenues sur 15 (9 rejouées, 6 relevées du moniteur)
  - [v] W0 moniteur : source de Pages sur « GitHub Actions », réglée dans Chrome après la connexion de Louis
  - [v] W1 tester (`f1f1e35`)
  - [v] W2 builder (sonnet/low) : `public/` copié de la maquette, `?demo` gardé (`2bdb4b0`)
  - [v] W3 builder (sonnet/medium) : `tools/snapshot.py` et `public/data.js` (`f5ab1b8`)
  - [v] W4 builder (sonnet/high) : `views.css` scindé en quatre fichiers, rendu identique (`a1daf7f`)
  - [v] W5 builder (sonnet/high) : politique de sécurité, `noindex`, icône, `404.html`, replis (`6a2b563`)
  - [v] W6 builder (sonnet/low) : `tools/sound_partials.py` versionné (`df3225a`)
  - [v] W7 builder (sonnet/medium) : `.github/workflows/pages.yml`, actions épinglées par SHA (`262e6a7`)
  - [v] W8 analyst (opus/high) : revue À CORRIGER, 0 critique, 1 important, 13 mineurs au pré-mortem (`todo.md`)
  - [v] W9 tester (sonnet/medium, `aa6ca82`) ; W9.2 masquage de l'identifiant 42, `--mask` et `tools/snapshot_mask.py` (`3a575af`), identifiant retiré de tout l'historique public (réécriture et push forcé du 21/11/2026, empreintes changées) ; W9.3 anneau rouge sous `?demo` (`4e0f591`)
  - [v] W10 moniteur : rendu validé par Louis le 21/11/2026 ; W11 moniteur : mise en ligne et constats sur l'adresse publique ; W12 checker (sonnet/medium) : point de contrôle ; W13 moniteur : README, contexte des agents, arbre condensé, reprise sur T2.a2

- P2 [nœud] : conception, sans code ; point de contrôle : le document de conception couvre les six critères du brief de P2.1
  - [v] P2.1 analyst : modèle de données, règles de calcul, architecture, découpage ; fait par : opus/high, deux affirmations relues par le moniteur
  - [v] P2.2 moniteur : `docs/design/conception.md`
- P4 [nœud] : maquette (§11), validée par Louis le 15/11/2026 (`mockups/system/`, sons compris) ; point de contrôle : rendu montré à Louis dans Chrome, choix validé
  - [v] P4.1 moniteur et Louis : `PRODUCT.md`, direction choisie par Louis (constellation façon Holy Graph de 42, après deux tirages), contrat dans `.impeccable/surfaces/`
  - [x] P4.2 builder : maquette `mockups/constellation/`, données réelles de `/professor` ; dépend de : P4.1 ; niveau : opus/xhigh (§11) ; fait par : opus/xhigh ; avis de Louis : concept intéressant, mais trop d'informations et de clics
  - [x] P4.3 builder : variante allégée `mockups/constellation-light/` (révélation progressive, fichiers de 750 lignes au plus) ; dépend de : P4.2 ; niveau : opus/high (retouche, pas une conception) ; fait par : opus/high ; avis de Louis : mieux, mais encore trop fourni
  - [x] P4.4 builder : navigation en trois niveaux `mockups/constellation-steps/` (cercle des sections, section sur toute la page, détail d'un palier) ; fait par : opus/high, puis fixer sonnet/medium (débordement d'1 px, statut répété sous les sections, une régression) ; « type » du niveau 3 lu comme l'objectif de la notion, à confirmer par Louis ; avis de Louis : à recueillir
  - [x] P4.5 builder : fenêtre de statut détaillée, au clic sur la carte des niveaux et des titres (consigne de Louis du 11/11/2026). Elle montre : le détail des titres ; les projets qui ont donné de l'XP pour atteindre le niveau actuel, sur 42 et sur le Système ; la progression vers les deux « I AM THE ANSWER » (42 et Système) ; les achievements de l'école en détail. Dépend de : P4.4 ; fait par : opus/high dans `mockups/constellation-steps/`, alignement du tableau corrigé par haiku/low ; avis de Louis : à recueillir
  - [x] P4.6 builder : page à part, réseau de neurones 3D des liens entre notions, en particulier les transferts (proposition de Louis du 11/11/2026). 3D par une copie locale de three.js (MIT), choisie par Louis le 11/11/2026, sans aucune ressource externe. Dépend de : P4.4 ; fait par : opus/high dans `mockups/neural-network/` (three.js 0.147.0, dernière version en scripts classiques), puis fixer sonnet/medium (étiquettes superposées, jargon interne, extrémités invisibles) ; avis de Louis : à recueillir
  - [x] P4.7 moniteur : retouches d'après la relecture de Louis du 11/11/2026, faites dans la nouvelle maquette `mockups/system/` (consigne du 15/11/2026 : une maquette d'abord, style des fenêtres du Système de *Solo Leveling*, carte blanche pour le reste) ; premier avis de Louis le 15/11/2026 : très favorable, retouches faites le jour même (domaine doré au rang S et violet au rang Nation, sons, texte du centre de la roue) ; avis suivant : à recueillir.
    - Roue (niveau 1) : titre de chaque carte à l'intérieur de sa section, sections agrandies pour qu'il y tienne ; les rangs restent à l'extérieur.
    - Niveau 2 : titre seul de chaque notion, sans parenthèse ni explication (règle de coupe vérifiée sur les 682 libellés réels).
    - États des notions : quatre rendus (« comprise » et au-dessus, en dessous, « déclarée », « non rencontrée ») en rareté de couleur, animation réservée aux états hauts, coupée sous `prefers-reduced-motion` ; même code sur la page 3D.
    - Niveau 3 : infobulle sur « Objectif » (valeurs possibles, d'après `methode.md`) et sur tout intitulé ou valeur obscur ; infobulles existantes relues.
    - Fenêtre de statut : « Titres » devient la liste des certifications reconnues ; les deux « I AM THE ANSWER » passent dans « Achievements » ; « Projets qui ont donné de l'XP » devient deux blocs, 42 et Système, avec une barre de niveau, le total d'XP et une liste déroulante de l'XP par projet.
  - [x] P4.8 moniteur : refonte du réseau 3D dans `mockups/system/network.html` (avis de Louis du 11/11/2026 : trop d'informations, panneaux trop longs, termes non expliqués, palette qui ne se démarque pas ; à garder : détail d'un lien, épaisseur selon le statut, rotation et zoom) ; retouches du 15/11/2026 à la demande de Louis : décor (étoiles, halos d'amas, socle), types de connexion en listes repliées, « Recadrer la vue » relance la rotation ; puis, même jour, dispositions au choix et échelle de rareté en sept couleurs pour les rangs et les états ; avis de Louis du 15/11/2026 : amas par domaine par défaut, arbre autour d'une notion racine en second, couches retirées, rotation qui reprend 0,5 s après un déplacement ou un zoom ; avis suivant : à recueillir (sphères de domaine dans l'arbre, sons) ; plan de refonte :
    - Premier écran : le réseau complet, dominant ; aucune fiche ouverte.
    - Un côté : légende compacte des types et statuts de lien, chaque terme avec une infobulle qui le définit (« analogue », « instance de »…) ; cliquer un type filtre le réseau (remplace la case « Transferts seulement »).
    - L'autre côté : liste déroulante des connexions, groupées par type, en titres courts « A → B ».
    - Détail seulement au clic sur une connexion (liste ou arête) : A → B, type, statut ; limite et preuve repliées derrière « Voir la preuve ». Le clic sur une notion met en avant ses liens et réduit la liste à ceux-ci.
    - Identité propre : une couleur franche et contrastée par type de lien (jamais l'or, réservé aux titres), étiquettes des notions au survol seulement, moins d'étiquettes d'amas.
- P3 [nœud] : plan d'implémentation, validé par Louis ; dépend de : P2 et P4
  - [v] P3.1 analyst : fiches de T1 à T12 ; fait par : sonnet/high, 15 ambiguïtés relevées et arbitrées par le moniteur
  - [v] P3.2 moniteur : `docs/design/implementation.md`, validé par Louis le 11/11/2026 (critères visuels de T11 après la maquette)

- P5 [nœud] : V1, construite en entier sur ordre de Louis du 15/11/2026 (« avec tous les choix validés jusqu'ici, commit et push »), une sous-tâche après l'autre (`docs/design/implementation.md`, section « Ordre d'exécution ») ; point de contrôle : T12 (`checker`). Chaque Tn se déroule en a (tester, tests rouges), b (builder, tests verts), c (analyst, revue VALIDÉ ou À CORRIGER), d (fixer, si à corriger). Niveaux pressentis : section « Niveaux d'agent » du plan, réévalués au lancement.
  - [x] T1 (a faite par sonnet/low ; b faite par sonnet/medium après une interruption par disque plein ; c faite par sonnet/high : À CORRIGER, 1 critique (fuite de secret), 6 importants, 12 mineurs ; d faite (tests par sonnet/low, correction par sonnet/medium))
  - [x] T2 (a faite par sonnet/medium, puis T2.a2 ; b faite par sonnet/medium, `5f35af6` ; c faite par sonnet/high : À CORRIGER, 0 critique, 3 importants, 11 mineurs au pré-mortem ; d faite (tests par sonnet/low, correction par sonnet/medium), `4c58603`)
  - [x] T3 (a faite par sonnet/high, `0584602` ; b faite par sonnet/medium, `95913cb` ; c faite par sonnet/high : À CORRIGER, 0 critique, 5 importants, mineurs au pré-mortem ; d faite (tests par sonnet/medium, correction par sonnet/high, `6d0e90e` et `7512aa3`) : module scindé en trois fichiers)
  - [x] T4 (a faite par opus/medium, `f8534bc` ; b faite par opus/high, `f108443` ; c faite par opus/high : À CORRIGER, 0 critique, 3 importants, 13 mineurs au pré-mortem ; d faite (tests par sonnet/high, `0400a5f` ; correction par opus/high, `b775680`) : serveur de retour concurrent ; la connexion réelle reste à faire par Louis)
  - [x] T5 (a faite par sonnet/medium, `5f817c7` ; b faite par sonnet/medium, `b8e8757` ; c faite par sonnet/medium : À CORRIGER, 0 critique, 2 importants, 6 mineurs au pré-mortem ; d faite (tests par sonnet/low, `118eeb2` ; correction par sonnet/medium, `30b0388`))
  - [x] T6 (a faite par sonnet/high (données réelles remesurées le 22/11/2026 : 19 cartes : 11 E, 8 sans rang, 0 D, 0 certification accessible), `126be78` ; b faite par sonnet/medium, `2df9c34` ; c faite par sonnet/high : À CORRIGER, 0 critique, 4 importants (dont un choix de règle sur le fait `niveau` laissé à Louis), 19 rangs réels identiques à un recalcul indépendant, mineurs au pré-mortem ; d faite (tests par sonnet/low, `320059b` ; correction par sonnet/medium, `6d7629c`))
  - [x] T9 (a faite par sonnet/medium (relations réelles remesurées le 22/11/2026 : 95 relations, 10 prérequis fragiles), `a101f30` ; b faite par sonnet/medium, `a6db694` ; c faite par sonnet/medium : À CORRIGER pour la seule mise en forme, 0 critique, recalcul indépendant identique ; d faite par sonnet/low, `6855450` ; réduite par A25 : contrôle des relations et prérequis fragiles)
  - [x] T7 (a faite par opus/high le 22/11/2026, 12 codes de raison à ajouter, `ef51ed5` ; b faite par opus/high, `2fc9d24` ; c faite par analyst opus/high : VALIDÉ, 0 critique, 0 important, recalcul indépendant identique (XP Système 717, écart non expliqué 150, 4 projets de l'exemple), mineurs au pré-mortem ; d sans objet)
  - [x] T8 (a faite par sonnet/medium, `e07bcf0` ; b faite, `202f1ba` ; c faite par sonnet/medium : À CORRIGER, 0 critique, 2 importants, mineurs au pré-mortem ; d faite (tests par sonnet/low, `a377390` ; correction par sonnet/medium, `ba48342`) : titre sans carte ou sans rang lisible `unmeasurable` (A6), `OverflowError` gardée, lignes de 95 caractères au plus)
  - [x] T10 (a faite par sonnet/medium le 28/11/2026, `6c70530` ; b faite par sonnet/medium, `ba2df2e` ; tests corrigés par sonnet/medium, `d015f11` ; c faite par opus/high : À CORRIGER, 1 critique (doublon d'identifiant « c » entre « C » et « C++ », vu au premier vrai `sync`), 5 importants, confidentialité et atomicité conformes ; d faite par sonnet/medium, `9601129` : identifiant de carte = nom du fichier, nom des titres dans `rules.toml`, erreurs imprévues journalisées sans secret ; premier vrai `sync` le 28/11/2026 : sans API 42 d'abord (code 0, `data/state.js` de 533 Ko, 19 cartes, 891 notions, 27 anomalies), puis avec l'API 42 après la correction T4.e (`User-Agent` générique, Cloudflare refusait les requêtes sans, erreur 1010, `9c0aba2`) : niveau 12,69 observé, XP 139 168 estimée, 49 projets validés et 1 238 achievements lus, aucun secret ni identifiant dans l'état ni le journal ; pas de nouvelle revue après d) ; non corrigés, au pré-mortem de `todo.md` : sources illisibles lues comme vides, libellés de 698 notions, tables de titres) : T14 passée APRÈS T10 par décision du moniteur le 28/11/2026 (Louis veut les données synchronisées dans la journée ; à confirmer par lui) ; `sync` écrit `names` = `{"en": {}}` en attendant
  - [x] T16 (insérée après T10 le 28/11/2026, fiche `implementation.md` section T16, A4) : lecteur du catalogue `projects_21.json` de 42calculator, extraction du mécanisme épinglé de T5 dans `pinned_file.py`, branchement dans `sync` ; a tester sonnet/medium (tests rouges), b builder sonnet/medium, c analyst sonnet/high, d fixer si À CORRIGER ; a faite par sonnet/medium le 28/11/2026 ; b faite par sonnet/medium le 28/11/2026, `aac22f8` (`pinned_file.py`, `project_catalogue.py`, section `[projects_catalogue]`, branchement dans `sync`, suite complète verte) ; c faite par analyst sonnet/high le 28/11/2026 : VALIDÉ, 0 critique, 0 important, 5 mineurs au pré-mortem (`todo.md`), recalcul indépendant identique (32 projets sur 49, difficulté totale 119 187), suite de 609 tests verte rejouée par le moniteur ; d sans objet ; 17 des 49 projets validés (Piscine) sont absents du catalogue : traités par T17
  - [x] T17 (faite le 28/11/2026 : a tests par sonnet/low, 16 tests dont 9 rouges ; b builder sonnet/low, `46cea0d`, 625 tests verts ; c analyst sonnet/medium : VALIDÉ, 0 critique, 0 important, 3 mineurs au pré-mortem ; d sans objet ; critère 4 réel (32 projets lus au lieu de 49) à jouer au prochain `sync`) (après T16 ; décision de Louis du 28/11/2026 : il a vérifié, ses projets de la Piscine ne comptent pas dans son niveau du 42cursus) : ne garder parmi les projets validés de l'API que ceux dont `cursus_ids` contient 21 (`api42_profile.py`, fiche T17 écrite dans `implementation.md` le 28/11/2026, cache en version 2), pour que l'écart non expliqué se calcule sur les 32 projets du catalogue ; vérification réelle réussie le 29/11/2026 (17 projets hors cursus écartés, 32 projets validés lus) ; niveau pressenti : sonnet/medium
  - [x] T18 (fiche `implementation.md`, section T18) : libellés français des notions dans `label` de l'état ; texte de la carte, sinon titre de `notions.md`, sinon identifiant et anomalie `missing_label`. Critères 1, 2 et 4 validés sur l’état généré le 29/11/2026 : 892 notions, aucun libellé vide, identifiant de repli, échappement résiduel ni anomalie `missing_label`.
    - [x] T18.a tester Codex (effort demandé medium) : contrôles locaux rouges pour les comportements attendus
    - [x] T18.b builder Codex (réglages hérités) : libellés résolus et branchés dans `sync.py` (700 lignes), vérifications locales réussies
    - [x] T18.c analyst Codex (effort demandé medium) : critères 3 et 5 à 7 tenus sur les sources du jour ; à corriger pour une ligne de `notions.md` dont l’identifiant est vide, que le lecteur peut accepter
    - [v] T18.d fixer Codex (réglages hérités) : titre préservé pour un identifiant vide ; libellé « Notion sans identifiant » et `missing_label` si le titre manque aussi. Assemblage revérifié sur les deux cas et contrôle en lecture seule des 892 notions du jour réussi.
  - [x] T11 (après P4) : adaptateur, raccordement des deux pages et deux langues faits. Aucun commit touchant `public/` n'est poussé avant T15 si une page cesse de fonctionner sur l'instantané (`pages.yml` redéploie à chaque push)
    - [x] T11.1 analyst : revue de l'adaptateur et écarts des vues de `index.html` ; fait par : sonnet/high, À CORRIGER, 2 critiques (rang « none », date absente), 9 importants
    - [x] T11.2 analyst : revue de l'adaptateur et écarts des vues de `network.html` ; fait par : sonnet/high, À CORRIGER, 1 critique (statuts de lien non traduits), 4 importants
    - [x] T11.3a tester : adaptateur et chargeur de données (`data-source.js` : état local ou instantané en ligne) ; fait par : sonnet/low, 32 tests dont 25 rouges
    - [x] T11.3b builder (fait par sonnet/high) : page Statut et `model.js` sur l'état réel ; pressenti : opus/high
    - [x] T11.3c builder (fait par sonnet/medium, 26 tests de la vitrine verts) : roue, domaines, certifications, événements ; dépend de : T11.1
    - [x] T11.3d builder (fait par opus/medium, 32 tests node et 26 de la vitrine verts) : adaptateur, chargeur `data-source.js`, points d'entrée des deux pages, page réseau ; dépend de : T11.3a
    - [x] T11.3e analyst (fait par sonnet/high) : À CORRIGER, 0 critique, 4 importants ; capture sans interface par le moniteur, rendu à montrer à Louis
    - [x] T11.3f fixer (fait par sonnet/medium) : les 6 constats de la revue corrigés ; rendu validé par Louis le 30/11/2026 ; commit des pages local, poussé seulement à la publication
    - [x] T11.4a analyst (fait par sonnet/medium) : inventaire des textes et découpage (fiche T11.4 de `implementation.md`)
    - T11.4 textes en français et en anglais (A27), choix de Louis pris le 30/11/2026 ; dépend de : T11.3, T11.4a
      - [x] T11.4.F0 tester (fait par sonnet/medium) : 44 tests, 429 textes français relevés
      - [x] T11.4.F1 builder (fait par sonnet/low) : `i18n.js` et les deux dictionnaires avec les raisons ; chaque feuille F2 ajoute ses clés
      - [x] T11.4.F2a builder (fait par sonnet/medium) : `model.js`, adaptateur, `dom.js`
      - [x] T11.4.F2b builder (fait par sonnet/medium) : roue, domaine, certifications, effets
      - [x] T11.4.F2c builder (fait par sonnet/medium) : statut, application, son (démo gardée en français)
      - [x] T11.4.F2d builder (fait par sonnet/medium) : événements enregistrés par clé, anciens gardés
      - [x] T11.4.F2e builder (fait par sonnet/medium) : réseau et scène
      - [x] T11.4.F3 builder (fait par sonnet/medium, page « indisponible » par fixer sonnet/low) : pages HTML et bouton de langue
      - [x] T11.4.F4 clés manquantes et orphelines : sans objet, tenu par les tests des feuilles précédentes
      - [x] T11.4.F5 analyst (fait par sonnet/high) : À CORRIGER, 0 critique, 1 important (page 404 vide sur une adresse à plusieurs segments), 4 mineurs au pré-mortem
      - [x] T11.4.F6 fixer (fait par sonnet/low) : texte de repli de la page 404 ; 78 tests JavaScript verts ; rendu montré à Louis avant publication
    - [x] T11.5 moniteur : dates d'obtention des achievements lues dans `data/achievement_dates.json` (facultatif, relevé sur l'intranet), achievements triés du plus récent au plus ancien ; XP des projets 42 calculée avec la note finale, listes triées sans les entrées à 0 XP
  - [x] T19 restes de la revue de T10 : source illisible lue comme vide, textes des titres dans `rules.toml` ; libellé `own analogy` (choix de Louis du 30/11/2026) et traduction manquante
    - [x] T19.a tester : tests rouges ; fait par : sonnet/low, 19 tests dont 13 rouges
    - [x] T19.b builder (fait par sonnet/medium, réuni avec T13.2b) : 707 tests verts, `state_builder.py` créé
  - T12 : vérification de bout en bout
    - [x] T12a builder (fait par sonnet/medium) : README, `EXTERNAL.md`, conception et fiche T7 à jour
    - [x] T12b checker (fait par sonnet/medium avec T13.4) : VALIDÉ, 0 critique, 0 important dans le projet, 5 mineurs au pré-mortem ; 717 tests Python et 78 JavaScript verts ; comptes remesurés : 19 cartes, 892 notions, 107 relations ; contrôles Chrome du moniteur le 30/11/2026 (données réelles et cas dégradés, 45 largeurs, clavier, mouvement réduit, son coupé) sans écart ; restent à Louis : page ouverte en `file://`, consentement API 42, rendu
  - [v] P5.0 analyst : écarts entre la maquette validée `mockups/system/` et le contrat de données du plan ; fait par : opus/high, 17 écarts (E1 à E17), repris par le moniteur dans les amendements A17 à A30
  - [x] T2.a2 tester (fait par sonnet/medium le 22/11/2026, `fdde9eb`) : contrat amendé (A17 à A25 et entité `names` de A27, 14 entités) ; niveau pressenti : sonnet/medium ; puis T2.b (sonnet/high), c, d
  - [x] T1.e tester puis builder (faite le 22/11/2026 : tests par sonnet/low, `5624fe3` ; code par sonnet/low, `242caac`) : `cert_ready_at_least` dans `config/rules.toml` et `config.py` (A22) ; avant T6 ; niveau pressenti : sonnet/low
  - [x] T13 (après T10, dans la V1 avant T12 : choix de Louis du 30/11/2026, « c'est le but de cette V1 ») : synchronisation lancée à la clôture d'une session `/professor` et formats de T0 (A29) ; dépôt des commandes, commit isolé
    - [x] T13.1 analyst : fiche (formats de T0, règle de clôture, lancement sans API) ; fait par : sonnet/high ; décision du moniteur : dans `projets.csv`, la dernière ligne d'un `id` fait foi (amende A5)
    - [x] T13.2a tester : `sync --no-api`, titre acquis sans fait, dernière ligne d'un projet ; fait par : sonnet/low
    - [x] T13.2b builder (fait par sonnet/medium), avec T19.b (même `sync.py`) ; dépend de : T13.2a, T19.a
    - [x] T13.2c analyst (fait par sonnet/high) : À CORRIGER, 0 critique, 2 importants, 8 mineurs au pré-mortem
    - [x] T13.2d builder (fait par sonnet/low) : avertissement du titre Système sans fait, XP reçue `estimated` ; 717 tests verts
    - [x] T13.3a builder (fait par sonnet/medium) : `suivi.py` et ses cas d'essai ; dépend de : T13.1
    - [x] T13.3 builder (fait par sonnet/medium) : règle de clôture et formats écrits dans le dépôt des commandes ; cinq projets perso enregistrés
    - [x] T13.4 checker (fait avec T12b) : VALIDÉ ; chaque format de la règle est lu par `sync` sans anomalie
  - [x] T14 (après T3 ; déplacée après T10 le 28/11/2026, `sync` n'en dépend pas ; fiche `implementation.md` section T14, écrite le 28/11/2026) : table `config/names-en.toml` des noms de `/professor` en anglais, lue par `sync` (aucun identifiant sans traduction, A27)
    - [x] T14.a tester (faite par sonnet/low le 28/11/2026 : 29 tests rouges, 654 au total, 625 anciens verts ; tests locaux) ; niveau pressenti : sonnet/medium
    - [x] T14.b builder (fait par sonnet/low le 28/11/2026 : `names.py` 176 lignes, `sync.py` 698 lignes ; 654 tests verts, 6 ignorés ; une fixture de T14.a corrigée par le moniteur : `ALPHA-2` oublié, la fiche exige tous les codes de certification des cartes) ; niveau pressenti : sonnet/medium
    - [x] T14.c remplissage de la table (fait par 20 agents haiku/medium le 28/11/2026 : un par carte et un pour les notions hors carte, les cartes et les paliers ; fusion et contrôles par script du moniteur : 929 entrées, 0 identifiant du jour sans libellé sur l'état du 28/11, lignes de 95 caractères par chaînes multilignes TOML, 654 tests verts) ; niveau pressenti : haiku/medium
    - [x] T14.d revue (faite par analyst sonnet/medium le 28/11/2026 : À CORRIGER, 0 critique, 1 important (« key codes » pour « scancodes »), 6 mineurs de traduction ; `names.py` et le diff de `sync.py` conformes à la fiche, 654 tests verts, critères 2 à 6 tenus ; échantillon de 132 lignes (80 tirées, 12 douteuses, 38 noms de cartes, paliers et certifications) relu, 0 identifiant du jour sans libellé ; 4 constats vérifiés par le moniteur : libellés, `RecursionError`, U+2028, prénom de la ligne 98) ; niveau pressenti : sonnet/medium
    - [x] T14.e correction des points de la revue (faite par fixer sonnet/low le 28/11/2026, `dcae995` : 6 libellés sur 7, `linux-bus-usb-hote` attend la décision de Louis ; 654 tests verts, diff relu par le moniteur) ; niveau pressenti : sonnet/low
  - T11 se découpe au lancement (A26 à A28) : adaptateur et fonctions pures, page `index.html`, page `network.html`, textes en deux langues ; opus/high pour les deux pages
  - [x] T15.0 fixer (fait par sonnet/low) : page « introuvable » dans la langue choisie sur toute adresse (consigne de Louis du 30/11/2026, `todo.md`)
  - T15 [nœud] : publication de la V1 sur GitHub Pages à la place de l'instantané (A31), fiche « T15 » de `implementation.md`
    - [x] T15.1 analyst (fait par sonnet/high) : fiche et découpage
    - [x] T15.2 moniteur et Louis (30/11/2026) : six décisions prises
    - [x] T15.3 tester (fait par sonnet/low) : publication et garde Git ; 57 cas rouges attendus
    - [x] T15.4a builder (fait par sonnet/low) : `publish`, `mask.py`, `mask_guard.py` et les trois hooks ; 757 tests Python, seuls S9 et S10 rouges tant que `public/data.js` existe (T15.6)
    - [x] T15.4b builder (fait par sonnet/low) : les deux pages lisent l’état publié ou local par `loadPageData` ; 100 tests JavaScript verts
    - [x] T15.4c fixer (fait par haiku/low) : commentaires devenus faux dans `public/js/`
    - [x] T15.5 builder (fait par sonnet/low) : `README.md`, `EXTERNAL.md`, `vitrine.md`, `conception.md` ; commitée avec le code
    - [x] T15.6 moniteur (30/11/2026, `848e7e0`) : instantané et ses tests locaux retirés, hooks activés ; 746 tests Python verts (8 ignorés), 100 tests JavaScript verts
    - [x] T15.7 analyst (fait par opus/high) : VALIDÉ, 0 critique, 1 important et des mineurs au pré-mortem (`todo.md`) ; 10 restrictions tenues sur 15, 0 non tenue, 5 à jouer sur le fichier réel ou au navigateur ; identités des commits locaux contrôlées contre le masque par le moniteur : rien
    - [x] T15.8 fixer : sans objet (T15.7 VALIDÉ)
    - [x] T15.9 moniteur : publié en local le 03/12/2026 sur l'état du jour, critères 1 à 13 tenus, rendu vu dans Chrome ; accord de Louis sur le rendu et les textes donné le 03/12/2026
    - [x] T15.10 moniteur : push le 03/12/2026 avec l'accord explicite de Louis, déploiement relancé par un nouveau run (`fb77f2a`), contrôle en ligne tenu (empreinte, `data.js` en 404, console vide)
    - [x] T15.11 moniteur : règle « donnée masquée » inscrite dans le dépôt des commandes le 03/12/2026 (commit `5a6058e`, `references/regles/donnee-masquee.md`) ; dépend de : T15.7
  - [>] T0 : formats de `/professor`, fondue dans T13 (A29)
  - T21 [nœud] : fiches des certifications (Louis, 30/11/2026), avant l'accord de T15.9 ; fiche « T21 » de `implementation.md`
    - [x] T21.1 analyst (fait par sonnet/low) : faits des 15 certifications lus sur les pages officielles ; durée du PCPP1, prix du PCPP2 et du RHCSA notés non confirmés par le moniteur
    - [x] T21.2 analyst (fait par sonnet/low) : 893 titres lus, 5 faux et 11 ambigus, corrections à décider par Louis
    - [x] T21.3 tester (fait par sonnet/low) : tests rouges de `certInfo`, `certDomains` et des textes, 27 rouges sur 127
    - [x] T21.4 builder (fait par sonnet/low) : textes, fonctions et fiche au premier plan, avec T20.3, le centrage des titres de fenêtre sur plusieurs lignes et un accès à chaque domaine couvert par une certification (Louis, 30/11/2026) ; dépend de : T21.1, T21.3 ; pressenti : sonnet/low
    - [x] T21.5 moniteur (30/11/2026) : publication locale depuis une copie synchronisée sans API ; vus dans Chrome : fiche CPA et ses deux liens de domaine, succès en français, pagination du niveau 42, titre d'aperçu sur deux lignes centré, console sans erreur ; rendu ouvert pour Louis
  - T20 [nœud] : achievements en français (Louis, 30/11/2026), avant l'accord de T15.9 ; fiche « T20 » de `implementation.md`
    - [x] T20.1 builder (fait par six haiku/medium) : 1 168 descriptions traduites, `achievements-fr.js` généré par le moniteur pour les 1 238 achievements
    - [x] T20.2 tester (fait par sonnet/low) : tests rouges de l'adaptateur et de l'intitulé (les paramètres `{achievement}` des textes restent)
    - [x] T20.3 builder (fait par sonnet/low avec T21.4) : adaptateur, intitulé « Succès », exemptions ; un faux positif du contrôle du français (« Pearson VUE ») corrigé dans le test par le moniteur ; 133 tests JavaScript et 747 tests Python verts
  - [x] T23 : refonte de la notation des notions (Louis, 30/11/2026) ; cadrage et plan dans `references/projects/professor-notation/` du dépôt des commandes ; publiée le 03/12/2026, reste du plan fait le 25/12/2026 (la relecture des listes de notions par Louis est au `todo.md`)
  - T22 [nœud] : pagination de « XP par projet » (Louis, 30/11/2026), avant l'accord de T15.9 ; fiche « T22 » de `implementation.md`
    - [x] T22.1 tester (fait par sonnet/low) : 19 tests rouges de `pageSlice`
    - [x] T22.2 builder (fait par sonnet/low) : liste paginée par 5, page dans l'adresse ; 152 tests JavaScript et 747 tests Python verts
- [x] PM [nœud] : pré-mortem, après T15 : constats des revues vérifiés un par un et corrigés, puis les axes d'un site (largeurs de 320 à 2 560 px, texte à 200 %, Firefox, sécurité, états dégradés, clavier, console, poids), fait le 25/12/2026 sans agent

### P0 Recherche (feuilles validées 4/4) et P1 Décisions (points tranchés 9/9)

- P0 [nœud] : réunir les faits nécessaires aux décisions de P1 ; point de contrôle : chaque question de P1 dispose de ses faits ou d'un manque nommé (validé par le moniteur ; pas de `checker`, faute de code ou de test à jouer)
  - [v] P0.1 analyst (`docs/research/professor-data.md`) : inventaire des données de `/professor` ; fait par : sonnet/medium, chiffres vérifiés par sondage, un compte corrigé (6 cartes sans notion suivie, et non 7)
  - [v] P0.2 general-purpose (`docs/research/42-system.md`) : niveaux officiels de 42 ; fait par : sonnet/medium, une source relue par le moniteur
  - [v] P0.3 moniteur (`docs/research/mechanics.md`) : mécaniques transposables
  - [v] P0.4 general-purpose (`docs/research/42-api.md`) : API de l'intranet 42 (authentification, endpoints, achievements, quotas) et source de repli des règles de calcul (42calculator) ; fait par : sonnet/medium, table XP relue par le moniteur


## Faits pour la suite

- Vitrine, pour T15 (V1) : `pages.yml` déploie `public/` ; `tools/snapshot-mask.txt` (local, ignoré par Git) doit exister sur toute machine qui génère `public/data.js` ; `python3 -m http.server` ne sert pas `404.html` ; sous `python3 -I`, un module frère de `tools/snapshot.py` demande un `sys.path.insert`.
- Seules les métriques M1, M2 et M4 ont assez de mesures. Les autres seraient aujourd'hui affichées comme « insuffisant » (`docs/research/professor-data.md`).
- Projets, XP et part de l'IA par notion n'existent pas dans `/professor` : ils conditionnent l'XP personnelle, les rangs et les titres.
- Revue de T1 (11/11/2026), pour les sous-tâches suivantes :
  - T4 : `check_env` renvoie `None` pour un port vide et `""` pour un identifiant ou un secret vides : les refuser au point d'usage avec un message dédié ; le `dict` renvoyé contient le secret en clair, à ne jamais journaliser.
  - T5 : vérifier `https://`, un délai borné puis le sha256 avant d'utiliser la table XP.
  - T6 : l'ordre des rangs est celui des tables `ranks.*` ; retirer les états de `states.excluded` avant toute comparaison « au moins X » (« déclarée » est en tête de `order`).
  - T7 : A7 place les points d'ancrage dans `config/rules.toml`, mais leur schéma (`[[calibration.anchors]]`) et son contrôle restent à ajouter.
  - T3 : `check_env` ne contrôle pas `IA_HISTORY_CSV` (existence, fichier ordinaire).
- Revue de T2 (22/11/2026), pour les sous-tâches suivantes :
  - Les `sources` d'une valeur statuée se passent en liste ou tuple de chaînes non vides.
  - `output.validate` refuse toute date hors AAAA-MM-JJ : T3 convertit les dates (`evenements.csv` en jj/mm/aaaa, `relations.csv` non ISO) et range en anomalie toute ligne dont le statut de relation n'est pas `theorique`, `reconnue` ou `demontree`, sinon une seule ligne fait échouer toute l'écriture.
  - Toute valeur de `calibration.value` et de `progress.value` doit être finie : T7 protège `r` contre `XP_42 = 0`.
  - Un nouveau code de raison s'ajoute à `model.REASON_CODES`, avec ses clés de `strings-fr.js` et `strings-en.js` (A27) ; manquent les causes `unmeasurable` d'A17 : source absente, table XP indisponible, projet sans ligne d'historique.
  - Le fichier écrit est en mode 0600 et remplace un lien symbolique : à documenter en T10 et T15. `sync` attrape `OutputError` et `ModelError`.
- Revue de T3 (22/11/2026), pour les sous-tâches suivantes :
  - T6 : une carte sans colonne « Certifications » (12 sur 19) donne des certifications `unmeasurable`, signalées par `cards[].has_certifications` faux ; le tiret cadratin seul dans une cellule veut dire « aucune ».
  - T7 : `next_review` vaut `None` pour 102 notions sur 179 (« à fixer », texte libre) : comportement normal, pas une panne.
  - Aucun fait `niveau`, `certification` ou `titre` n'existe dans les données réelles.
  - T9 et T14 : les relations vers un identifiant inconnu sont gardées ; `notions[].section` et `cards[].ids` portent les rattachements.
  - Le module `professor.py` approche 750 lignes : toute extension passe par une scission en `professor_csv.py` et `professor_markdown.py`.
- Revue de T4 (22/11/2026), pour les sous-tâches suivantes :
  - `Api42Result.error` contient le chemin absolu du cache, donc le nom d'utilisateur : T10 et T15 l'écartent de tout ce qui est publié.
  - La liste blanche retire `cursus_ids` : T5 ne distingue pas les projets de la piscine (cursus 9) de ceux du cursus 21.
  - T10 appelle `read_api42(check_env(...), <data/cache/api42.json>)`, qui bloque jusqu'à 120 s sur le consentement, et configure `logging` (niveau, horodatage).
  - T11 traduit les codes `cursus_absent`, `level_invalid` et les natures d'anomalie `malformed_project`, `malformed_achievement` (A27).
  - À vérifier à la connexion réelle (Louis) : que l'intranet 42 accepte la redirection `http://127.0.0.1:<port>/callback`.
- Revue de T5 (22/11/2026), pour les sous-tâches suivantes :
  - T10 : un `XpTableResult` `ok` peut porter un `error` non nul (cache non écrit) : c'est un avertissement à journaliser, pas un échec ; un statut `cache` après hash différent porte les deux hashes dans `error`.
  - T7 : `xp_for_level` rend un `int` (arrondi à la moitié vers le haut) et `level_for_xp` un `float` avec le code `xp_interpolated` ; les niveaux décimaux se passent en `float` (pour un contrat décimal exact, `Fraction(repr(niveau))`).
  - T11 : traduire `xp_table_unavailable`, `level_out_of_table`, `xp_out_of_table`, `xp_invalid` (A27).
- Revue de T6 (22/11/2026), pour les sous-tâches suivantes :
  - T10 : lire d'abord le statut de `rank_card` avant d'interpréter `next_rank` (qui vaut `None` aussi quand les règles sont inutilisables), `card_certifications` et `rank_anomalies` ; pré-indexer les états des notions pour toutes les cartes.
  - T11 : traduire `tier_fallback`, `half_tier_rule`, `empty_tier`, `level_fact_missing` (A27) ; le `detail` d'une certification vaut toujours `None`.
  - Aucun fait `niveau`, `certification` ou `titre` n'existe dans le suivi réel.
- Revue de T9 (22/11/2026), pour les sous-tâches suivantes :
  - T10 : `network_anomalies(relations, notions, cards, rules)` rend un tuple d'`Anomaly` (fichier `relations.csv`) à ajouter tel quel à `anomalies[]` ; `control_relations` rend aussi les relations gardées, seules à passer à la page ; `rules/guard.py` expose `never_raises(fallback)` et `empty`, que T7 et T8 peuvent importer.
  - Sur les données du 22/11/2026 : 95 relations gardées, 1 extrémité inconnue (`relations.csv:32`), aucun cycle, doublon ni statut inconnu, 10 prérequis fragiles (sources « en cours » 8, « découverte » 2) : à corriger dans une session `/professor`.
- Revue de T7.a (22/11/2026), pour T7.b et T10 :
  - `output.SCHEMA` n'a pas de clé `level42.unexplained_gap`, que la fiche T7 met dans `level42` : l'ajouter au schéma (T2) avant que T10 écrive l'état.
  - Le catalogue 42 (`projects_21.json`, champ `difficulty`, A4) n'a aucun lecteur et `Api42Result.projects` ne porte pas `difficulty` : forme supposée `{slug, name, difficulty}`, à vérifier sur le fichier réel.
  - `calibration.py` ne peut pas importer `sources/` : l'interpolation exacte de `xp_table.py` (`_interpolate`) passe dans un module neutre.
  - `config/rules.toml` n'a pas de points d'ancrage (`[[calibration.anchors]]`) et `config.py` ne les contrôle pas ; personne ne reporte un point signalé `recalibrated` (A7).
  - `_PROJECT.date` est un texte non nullable alors que T3 rend `date: None` pour une date `mm/aaaa`.
- Revue de T7.b (22/11/2026), pour T10 et la revue T7.c :
  - `read_history` rejette déjà les auteurs inconnus (`unknown_author`) et `read_projects` les cadres et statuts invalides : T10 ne signale pas deux fois la même ligne ; l'anomalie `malformed_project` de `xp.py` ne sert qu'aux enregistrements construits à la main.
  - Sans chargeur du catalogue `projects_21.json`, tout projet est `unmeasurable` (`equivalent_unknown`) ; la source tierce s'appelle `catalogue_42` (nom choisi par le builder).
  - Un point d'ancrage recalibré n'est valable que si `calibration.value["recalibrated"]` est vrai ; rien ne l'écrit dans `config/rules.toml` ; `extend_trajectory` ne valide pas les lignes précédentes (T10 contrôle `data/history/`).
  - `docs/design/conception.md:103-106` et `README.md:40` ne citent pas `interpolation.py` ; `rules/xp.py` importe `PROJECT_SETTINGS` et `PROJECT_STATUSES` de `output.py`, valeurs aussi déclarées dans `sources/professor.py:46-47`.
- Revue de T7.c (22/11/2026), pour T10 :
  - Sans aucun point d'ancrage, `calibrate` rend niveau et calibration `unmeasurable` (`no_anchor`) et non « provisoire, r = 0 » : T10 pose un premier point dans `config/rules.toml` pour tenir le critère 4 de T7.
  - Quand `calibration.value.recalibrated` est vrai, `calibration.value.anchor` (avec `r`) est le point à reporter dans `config/rules.toml` (A7).
  - `projects=None` veut dire « fichier absent » (raison « aucun projet perso ou pro enregistré ») : T10 ne passe jamais `None` pour un échec de lecture (distinction A5).
  - Une XP Système sous le dernier point ne produit aucune ligne de trajectoire (niveau Système `insufficient`).
  - Le `\|` du `grep` du critère 3 de T7 vient de l'échappement Markdown du tableau : la commande se lance avec `|`.
- Rapport de T16.a : interface lue dans `docs/design/tests-local.md` (local)
- Revue de T14.d (28/11/2026) :
  - `linux-bus-usb-hote` : `(analogy by Louis)` porte un prénom dans une table d'un dépôt public ; décision de Louis avant de changer (`(own analogy)` serait le plus petit changement).
  - Gardés après vérification : `ranges` (`cpp-iterateurs`), `sargability`, `wildcards`, `globbing`, `RoPE`. Les libellés français des notions se relisent dans `cartes/*.md` et `notions.md`, pas dans `data/state.js`.
- Le niveau 25 n'est pas un jalon officiel de 42 : le titre reste un objectif personnel, à calibrer sur la table XP de l'API de l'intranet.
