# Plan d'implémentation de la V1 (P3)

Ce plan détaille les sous-tâches T1 à T12 de `docs/design/conception.md`. Pour chacune, il donne les entrées, la sortie, les fichiers, des critères vérifiables (avec leur commande exacte) et le pré-mortem du code. Les fiches viennent de la feuille P3.1 (11/11/2026) ; les arbitrages du moniteur sur les ambiguïtés relevées précèdent les fiches et l'emportent sur elles en cas d'écart. Le plan doit être validé par Louis avant toute ligne de code.

## Noms en anglais

Tous les identifiants, noms de fichiers, de dossiers, d'options en ligne de commande et de variables s'écrivent en anglais (règle « Langue du code » de `/best-practice`). Les textes de l'interface restent en français. Les noms de modules ci-dessous sont transposés dans les fiches. Les autres noms français qui restent dans les fiches (options, variables) sont indicatifs : l'agent qui crée un fichier le nomme en anglais.

| Conception | Nom retenu |
|---|---|
| `synchro` | `system_sync` (`python3 -m system_sync sync`) |
| `regles/`, `rangs`, `titres`, `reseau` | `rules/`, `ranks`, `titles`, `network` |
| `modele.py`, `sortie.py`, `table_xp.py` | `model.py`, `output.py`, `xp_table.py` |
| `config/regles.toml` | `config/rules.toml` |
| `data/etat.js`, `window.SYSTEME` | `data/state.js`, `window.SYSTEM_STATE` |
| `{valeur, statut, sources[], raison}` | `{value, status, sources[], reason}` |
| `observe`, `estime`, `insuffisant` | `observed`, `estimated`, `insufficient` |

Les noms qui viennent de `/professor` (`cartes/`, `notions.md`, `relations.csv`, `evenements.csv`, `projets.csv`, les colonnes et leurs valeurs) restent tels quels : ce sont des données externes.

## Arbitrages sur les ambiguïtés

- **A1, faits ajoutés à `/professor`** (formats de T0) :
  - `niveau` : `metrique` = `niveau`, `domaine` = nom de la carte (titre `# Carte : <Nom>`), `notion` vide, `valeur` parmi `débutant`, `intermédiaire`, `avancé`, `transcendée`, `preuve` = chemin du banc ;
  - `certification` : même forme, avec `valeur` = code de la certification ;
  - `titre` : `valeur` = identifiant du titre, pour qu'un titre acquis ne se perde jamais (voir A7).
- **A2, Nation** : tant que S n'est pas atteint, Nation est « non atteint » (observé). La valeur ne passe à « insuffisant » que si S est atteint et que la liste des certifications de la carte est illisible. Une certification partagée entre plusieurs cartes compte pour chacune d'elles.
- **A3, API** : on lit l'entrée de `cursus_users` dont `cursus.id` vaut 21, jamais l'élément d'index 21.
- **A4, XP de base des projets** : elle vient de `projects_21.json` de 42calculator, lu à distance et épinglé (commit et sha256), avec le même mécanisme que la table XP de T5. Valeur estimée, source tierce.
- **A5, `projets.csv`** :
  - `cadre` : `perso` ou `pro` ;
  - `statut` : `en cours`, `livré` ou `abandonné` ;
  - `id` : comparé sans tenir compte de la casse à la colonne `projet` d'`historique-ia.csv` ;
  - une clé est ambiguë quand plusieurs graphies d'`historique-ia.csv` désignent un même `id` ; elle se signale en anomalie et se corrige en T0 ;
  - fichier absent : statut « absent », distinct d'un échec de lecture, et XP Système égale à l'XP 42.
- **A6, calibration** :
  - un seul segment, du dernier point d'ancrage jusqu'au niveau 25 ;
  - r = XP perso et pro livrée depuis le premier point, divisée par l'XP 42 gagnée sur la même période ;
  - r ne s'estime qu'avec au moins 3 projets livrés ET au moins 90 jours depuis le premier point ;
  - XP arrondie à l'entier ;
  - sans `projets.csv`, le niveau Système est estimé (la table est tierce) avec la raison « aucun projet perso ou pro enregistré ».
- **A7, état persistant** :
  - un titre acquis s'enregistre comme fait `titre` dans `/professor` (T0) : il ne dépend jamais de `data/`, qui est ignoré par Git ;
  - les points d'ancrage de la calibration sont des données versionnées de `config/rules.toml` ;
  - la trajectoire (`data/history/`, une ligne par synchronisation) reste locale, et sa perte est acceptée ;
  - la reconstitution par `marked_at` est hors V1.
- **A8, état « déclarée »** : supprimé ; les sept états se comparent de « découverte » à « transcendée » et aucune comparaison « au moins X » n'exclut d'état.
- **A9, rangs** :
  - « la moitié » vaut ⌈n/2⌉ ;
  - un palier vide ne remplit jamais une condition « toutes les notions » ;
  - un fait `niveau` vaut aussi pour les paliers précédents (`methode.md:262` : un niveau ne se valide qu'après le précédent).
- **A10, schéma** :
  - une 12e entité `network` (`nodes`, `edges`, `highlights`) ;
  - `notions{}` contient les 682 notions de carte et les notions suivies hors carte, avec l'état « non rencontrée » pour celles que le suivi ne contient pas ;
  - un champ simple (`card` d'une notion hors carte) peut valoir `null` sans statut ; seules les valeurs statuées suivent la règle de la raison ;
  - une valeur observée a au moins une source ;
  - T9 dépend aussi de T6 pour les manques.
- **A11, fichiers manquants à l'arborescence** : `config.py`, `__main__.py` et les `__init__.py` sont créés par T1 ; la commande `verifier` (contrôle du format des sources) est rattachée à T10 ; `EXTERNAL.md` est écrit par T4 et complété par T5.
- **A12, noms** : en anglais, voir ci-dessus.
- **A13, événements et relations** :
  - la V1 ne lit dans `evenements.csv` que les faits `niveau`, `certification` et `titre` ; les autres lignes sont comptées comme lues, sans autre traitement ;
  - T3 ne rejette que les lignes mal formées ;
  - une relation vers un identifiant inconnu est gardée, avec un nœud « inconnu » signalé suspect en T9.
- **A14, vérification de la page** : le comportement de la page se vérifie dans Chrome par le moniteur.
- **A15, OAuth** :
  - l'URI de redirection et l'écoute utilisent toutes deux `127.0.0.1` ;
  - chaque synchronisation redemande le consentement dans le navigateur (pas de jeton de rafraîchissement en V1) ;
  - le cache de l'API s'affiche « observé au <date> », sans limite d'âge en V1.
- **A16, API de `config.py`** (moniteur, 11/11/2026) : `ConfigError`, `load_rules(path)`, `rules_fingerprint(path)`, `load_env(path)` et `check_env(env)`.

## Amendements du 15/11/2026 (après la maquette)

La maquette `mockups/system/`, validée par Louis le 15/11/2026, lit des données que le plan du 11/11 ne prévoyait pas (rapport de la feuille P5.0, écarts E1 à E17). Ces amendements l'emportent sur les arbitrages A1 à A16 et sur les fiches. Validés par Louis le 15/11/2026.

- **A17, quatre statuts** (choix de Louis, `PRODUCT.md`) : `observed`, `estimated`, `insufficient`, `unmeasurable`.
  - `unmeasurable` : aucune mesure n'est possible (source absente, API sans consentement, table indisponible, projet sans ligne d'historique, carte sans colonne « Certifications ») ; valeur `null` et raison obligatoires.
  - `insufficient` : des conditions existent et ne sont pas remplies (seuils de prudence, calibration « provisoire ») ; raison obligatoire, valeur facultative.
  - Partout où une fiche écrit « insuffisant » pour une donnée absente, lire `unmeasurable` (T4, T5, T7, T8, T10, A2, A6).
- **A18, raison traduisible** : toute raison porte `reason_code` (vocabulaire fermé, en anglais, déclaré dans `model.py`) en plus de `reason` (phrase française de repli) ; la page traduit le code (voir A27).
- **A19, « aucun rang »** : valeur observée `"none"` ; `rank.value` appartient à `E`, `D`, `C`, `B`, `A`, `S`, `Nation`, `none`.
- **A20, rang suivant** : `cards[].gaps` devient `next_rank`, objet ou `null` au rang maximal : `rank`, `condition` (texte tiré des règles), `progress` (valeur statuée), `total` (entier ou `null`), `missing` (`[{id, state}]`).
- **A21, certifications** : `cards[].certifications[]` = `code`, `detail` (texte ou `null`), `notions` (identifiants des notions dont la colonne « Certifications » des cartes cite ce code, toutes cartes confondues, liste éventuellement vide), `conditions` (`null` en V1), `obtained` (valeur statuée), `obtained_on` (date ISO ou `null`, date du fait `certification`), `accessible` (valeur statuée, calculée par T6 : toutes ses notions au moins au seuil `cert_ready_at_least` ; `unmeasurable` sans `notions`). `tier` est retiré. La ligne `Codes` de A2 et de `c:91` est remplacée par la colonne « Certifications » des cartes (6 cartes sur 19 au 15/11/2026).
- **A22, cibles et règles exportées** : `level42.target_xp` (valeur statuée, estimée d'après la table XP) ; entité `rules` : `proof_order` (ordre des états sans les exclus ni « non rencontrée »), `excluded_states`, `rank_d_threshold`, `cert_threshold`, `target_level`. `config/rules.toml` gagne `[states] cert_ready_at_least = "retenue"`, contrôlée par `config.py`.
- **A23, achievements de 42** : entité `achievements` à part : `complete` (valeur statuée booléenne, `unmeasurable` avec le code `full_list_unavailable`), `items[]` = `id`, `name`, `description`, `obtained` (statuée), `obtained_on`, `title` (les trois derniers nullables). `titles[]` ne garde que les deux « I AM THE ANSWER », sans « (42) » dans `name`.
- **A24, notions, relations, sources** : `notions{}.section` (titre `## <domaine>` de `notions.md`, ou `null`) ; relations en `source`, `target` et statut brut de `/professor` (`theorique`, `reconnue`, `demontree`) ; `sources[].observed_at` (date ISO ou `null`, pour A15).
- **A25, entité `network` retirée** (E16) : la page construit le réseau depuis `relations[]` et `notions{}`. T9 se réduit au contrôle des relations (extrémité inconnue, auto-relation, doublon, cycle de prérequis signalé) et au repérage des prérequis fragiles (prérequis sous « comprise » alors que sa cible est au moins « comprise »). Louis, le 15/11/2026 : un prérequis connu ne devrait pas être fragile ; s'il l'est, le suivi est à revérifier pour que les mesures soient fiables. Un prérequis fragile n'est donc pas affiché comme une information : `sync` le range dans `anomalies[]` (nature `fragile_prerequisite`, les deux notions et leurs états), à corriger dans une session `/professor`. `anomalies[]` et `trajectory[]` restent produites ; leur affichage va au pré-mortem.
- **A26, calculs de la page** : `public/` garde des fonctions pures d'affichage : rang du bloc « Niveau 42 » (7 tranches d'XP égales de 0 à `target_xp`), rang du bloc « Niveau Système » (moyenne des rangs des domaines, `none` et `unmeasurable` comptés 0), tons de rareté, comparaison de deux visites (boîte « Événements », `localStorage`). Le niveau Système affiché reste celui de la calibration (A6) : la moyenne ne donne que le rang du bloc (E17, confirmé par Louis).
- **A27, deux langues** (consigne de Louis du 15/11/2026) : la page s'affiche en français ou en anglais. Tous ses textes (libellés, infobulles, raisons par `reason_code`, annonces, page de repli) vivent dans un fichier par langue, `public/js/strings-fr.js` et `strings-en.js`. Les deux ont les mêmes clés, toutes non vides, et aucun texte français ne reste en dur dans `public/` hors de `strings-fr.js`. Les noms de notions, de domaines, de paliers et de certifications viennent de `/professor`, en français : leur traduction vit dans une table versionnée du projet, `config/names-en.toml` (identifiant vers libellé anglais), jamais dans les fiches du skill (choix de Louis du 15/11/2026). `sync` l'exporte dans une entité `names` (`en` : identifiant vers libellé) et signale en anomalie, code `missing_translation`, tout identifiant de `/professor` absent de la table ; la page affiche alors le libellé français. Feuille T14 : remplir la table (682 notions de carte, notions hors carte, domaines, certifications au 15/11/2026) de sorte qu'aucun identifiant du jour ne manque.
- **A28, page (T11)** : deux pages, `public/index.html` et `public/network.html` ; copie tierce `public/vendor/` (three.js 0.147.0 et `OrbitControls.js`, MIT, jamais reformatés), exemptée des critères 2 et 4 et du plafond de 750 lignes, comme les licences des polices et l'espace de noms SVG ; `css/views.css` (756 lignes) à scinder ; `js/demo.js` non porté ; contrôle de `schema_version` ajouté ; un module adaptateur lit `window.SYSTEM_STATE` (la maquette lit `window.SYSTEME`, d'une autre forme). Sons : `public/js/sound-data.js` est généré par `tools/sound_partials.py`, versionné avec lui ; `sound effects/` reste hors de Git.
- **A29, synchronisation depuis `/professor`** (consigne de Louis du 15/11/2026) : aucune copie statique du suivi ; `sync` lit les fichiers de `/professor` et régénère `data/state.js`. Feuille T13, après T10 : la clôture d'une session `/professor` lance `sync` sans l'API 42 (cache relu), par une règle du dépôt des commandes ; T0 (faits `niveau`, `certification`, `titre`, `projets.csv`) se fait dans la même feuille, les formats étant ceux de A1, A5 et A21.
- **A30, comptes** : les comptes réels des fiches datent du 11/11/2026 (16 cartes ; 19 au 15/11). Chaque feuille les remesure à son lancement. L'état compte 14 entités (`rules`, `achievements`, `names` ajoutées, `network` retirée) ; le critère 3 de T12 lit `d['cards']`.

## Amendement du 21/11/2026 (publication)

- **A31, vitrine puis V1** (Louis, 21/11/2026) : la phase W (`docs/design/vitrine.md`) publie d'abord la maquette sur GitHub Pages dans `public/`, avec un instantané `public/data.js` (`window.SYSTEME`) produit par `tools/snapshot.py`. A29 (« aucune copie statique du suivi ») est suspendu pour cet instantané seulement, jusqu'à T15. `js/demo.js` est porté et gardé (Louis, 21/11/2026), contrairement à A28. Conséquences sur la V1 :
  - T11 part du `public/` de la vitrine (aucun nouveau portage depuis `mockups/system/`) : adaptateur vers `window.SYSTEM_STATE`, deux langues (A27), contrôle de `schema_version` ; le critère 2 de T11 exclut `public/vendor/` et les licences `.txt`.
  - T15, après T12 : la page publiée lit l'état produit par `sync`, copié dans `public/` sans les champs internes (anomalies, chemins des sources) ; `tools/snapshot.py` et `public/data.js` sont retirés ; la procédure « Rafraîchir la vitrine » devient celle de la publication de la V1. T13 ne pousse jamais seul : publier reste une action demandée par Louis, sauf décision contraire de sa part à T13.

## Ordre d'exécution

Un seul agent à la fois (consigne de Louis du 11/11/2026), donc sans worktree. Chaque sous-tâche passe par l'étape 4 (un `tester` écrit ses tests, rouges), puis l'étape 5 (un `builder` les fait passer au vert), puis la revue de l'étape 6 et la correction de l'étape 7.

Ordre (A31) : la vitrine (W0 à W13), puis T1, T2, T3, T4, T5, T6, T9, T7, T8, T10, T11, T12 (`checker`), T15, puis le pré-mortem. T0 se fait en session `/professor`, à n'importe quel moment : la V1 fonctionne sans T0, avec des valeurs « insuffisant ».

## 0. Conventions communes

**Citations.** `c:N` renvoie à la ligne N de `docs/design/conception.md`, `p:N` à `docs/plan.md`, `bp:N` à `~/.claude/commands/best-practice.md`, `m:N` à `methode.md`, `rc:N` à `regles-communes.md`.

**Qualité du code.** Elle suit la PARTIE B, donc les règles communes (`rc:13`) :
- 95 caractères par ligne au plus ;
- un argument par ligne dans un appel enveloppé ;
- aucun tiret cadratin ;
- 750 lignes de code au plus par fichier ;
- une erreur par cause, qui nomme `fichier:ligne`, le champ et la valeur reçue (`bp:185-186`) ;
- journal avec niveau et horodatage pour tout script sans supervision (`bp:196`) ;
- aucun accès réseau sans délai borné (`bp:190`).

**Variables d'environnement proposées pour T1** (la conception ne les nomme pas, `c:39`) : `PROFESSOR_SUIVI_DIR`, `IA_HISTORY_CSV`, `API42_CLIENT_ID`, `API42_CLIENT_SECRET`, `API42_CALLBACK_PORT`.


---

## 1. Fiches T1 à T12

### T1 : squelette, `.gitignore`, `.env.example`, `rules.toml`

- **Entrées** : `c:99-110` (arborescence), `c:39` (contenu de `rules.toml`), `c:113` (Python 3.12, bibliothèque standard seulement), `p:49-67` (décisions P1 : rangs, taux d'IA, titres). `.gitignore` existant : il contient déjà `.env` et `data/`, mais pas `__pycache__/`. `README.md` existant : il dit « aucune ligne de code n'existe encore ».
- **Faits à intégrer** : la table XP est épinglée sur le commit `520b8e938ac8f685a4bc647bba45d0b409282714` (dernier commit touchant `data/experience_21.json`, 14/05/2024). Son sha256 est `7b98ff202015868ed400f339589e6ca00dc009d436a599c3f2272b5c0e258771`, identique à celui de `main` au 11/11/2026. URL brute : `https://raw.githubusercontent.com/lucas-ht/42calculator/520b8e938ac8f685a4bc647bba45d0b409282714/data/experience_21.json`.
- **Sortie** : arborescence importable, règles chargeables, variables documentées.
- **Fichiers**
  - Créés : `config/rules.toml`, `.env.example`, `source/system_sync/__init__.py`, `source/system_sync/sources/__init__.py`, `source/system_sync/rules/__init__.py`, `source/system_sync/config.py` (chargeur de `rules.toml` et de `.env`, ajout non listé, voir A11).
  - Modifiés : `.gitignore` (ajout de `__pycache__/`), `README.md` (état et structure actuels, `bp:284-286`).
- **`rules.toml` (types de rang et de titre en données, `c:39`)** : tables proposées `states` (ordre), `ranks` (une entrée par rang avec son `type` et ses paramètres), `ia` (louis 1.0, mixte 0.5, ia 0.0, `lecture` ignorée), `xp_table` (url, commit, sha256), `calibration` (niveau cible 25, `r_initial` 0, seuils 3 projets et 90 jours), `titles`. Commentaires de 3 lignes au plus.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Paquet importable | `PYTHONPATH=source python3 -c "import system_sync, system_sync.sources, system_sync.rules"` | code 0, aucune sortie | c:99-110 |
| 3 | Familles de règles | `python3 -c "import tomllib; print(sorted(tomllib.load(open('config/rules.toml','rb'))))"` | `['calibration', 'ia', 'projects_catalogue', 'ranks', 'states', 'titles', 'xp_table']` (ordre trié par la commande ; `projects_catalogue` ajoutée par T16) | c:39 |
| 4 | Taux d'IA | `python3 -c "import tomllib; print(tomllib.load(open('config/rules.toml','rb'))['ia'])"` | `{'louis': 1.0, 'mixte': 0.5, 'ia': 0.0}` | c:39 |
| 5 | Épingle de la table XP | `grep -c "7b98ff202015868ed400f339589e6ca00dc009d436a599c3f2272b5c0e258771" config/rules.toml` | `1` | c:115, c:150 |
| 6 | Git | `grep -cE '^(\.env\|data/\|__pycache__/)$' .gitignore` | `3` | c:143 |
| 7 | Aucun secret | `grep -nE '^API42_CLIENT_SECRET=.+' .env.example` | aucune ligne (code 1) | c:39 |
| 8 | Forme | `grep -rnE '.{96,}' source config --include='*.py' --include='*.toml'` ; `grep -rnP '\x{2014}' source config README.md .env.example` | aucune ligne, code 1 pour les deux | rc:13 |
| 9 | README à jour | `grep -c "aucune maquette ni ligne de code" README.md` | `0` | bp:284 |

- **Pré-mortem** : `.env` en CRLF ou avec BOM ; valeur contenant `=`, `#` ou des espaces ; `~` et chemins relatifs ; `rules.toml` avec BOM ; locale non UTF-8 (`LANG=C`) ; `.env` lisible par tous (avertir si le mode dépasse 600, documenté en V1 par `chmod 600` dans le README) ; empreinte qui change avec les fins de ligne ; caractère de contrôle (NUL, BEL) dans une valeur du `.env`.
- **Niveau** : builder sonnet/medium. Structure et configuration, le point délicat est le contenu de `rules.toml`.

### T2 : modèle, schéma de sortie, validateur

- **Entrées** : T1, `c:9-12` (valeur statuée, `null` et raison obligatoire si insuffisant), `c:14-30` (11 entités), `c:32-35` (liste blanche, « Solidité » non exportée), `c:107` (`output.py`).
- **Sortie**
  - `model.py` : valeur statuée `{value, status, sources[], reason}` avec ses invariants, et anomalie `(fichier, ligne, nature, détail)`.
  - `output.py` : schéma fermé des entités, `valider` (liste de chemins et de causes), `écrire` atomique (validation d'abord, temporaire dans le même dossier, `os.replace`, `allow_nan=False`) qui produit `window.SYSTEM_STATE = {...};`.
- **Fichiers**
  - Créés : `source/system_sync/model.py`, `source/system_sync/output.py`.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Pas de NaN | `grep -c "allow_nan=False" source/system_sync/output.py` | `1` | c:16 |
| 3 | Remplacement atomique | `grep -c "os.replace" source/system_sync/output.py` | ≥ `1` | c:107 |
| 5 | Taille | `wc -l source/system_sync/model.py source/system_sync/output.py` | chacun ≤ 750 | bp:226 |

- **Pré-mortem** : `</script>` et U+2028 dans les chaînes ; `OSError` injecté après écriture partielle (temporaire supprimé) ; deux écritures simultanées ; lien symbolique `state.js` ; état de 10 Mo ; substitut Unicode isolé ; booléen pris pour entier ; clé non chaîne.
- **Niveau** : builder sonnet/high. C'est le contrat de toute la chaîne, et le validateur s'écrit à la main sans bibliothèque.

### T3 : lecteurs de `/professor`

- **Entrées** : T2 (anomalies, `sources[]`) ; les 5 sources en lecture seule ; `c:35` (colonnes par nom, découpe sur `|` non échappé), `c:30` (anomalies avec `fichier:ligne`), `c:88-95`.
- **Formats constatés** :
  - **Carte** : titre `# Carte : <Nom>`, ligne `- **Notions** : 42, dont 5 déjà suivies.`, 4 sections `## Débutant|Intermédiaire|Avancé|Transcendée`, tableaux `| Id | Notion |`. Les certifications sont du texte libre ; il n'existe aucune ligne `Codes`.
  - **`notions.md`** : une section `## <domaine>` par carte (plus « Principes »), tableaux à 10 colonnes (Id, Notion, Objectif, État, Dernière pratique, Intervalle, Prochain rappel, Dernier M1, Rechutes, Solidité). `\|` est échappé. Les dates peuvent valoir « à fixer ».
  - **`relations.csv`** : 7 colonnes `date,source,relation,cible,statut,limite,preuve`. Statuts sans accent : `theorique`, `reconnue`, `demontree`. Types : `prerequis`, `complementaire`, `instance_de`, `analogue`, `transfert`.
  - **`evenements.csv`** : 9 colonnes. `session` vaut « passe-niveaux » aux lignes 708-731 (24 lignes) ; `notion` est vide à la ligne 491 (cadrage).
  - **`historique-ia.csv`** : 7 colonnes, `auteur` ∈ {ia, louis, mixte, lecture}.
- **Sortie** : cartes (nom, paliers, ids dans l'ordre, compte déclaré), notions suivies (sans « Solidité »), relations (dernière ligne d'un triplet), événements, lignes d'historique, `projets.csv` facultatif (A5), faits `niveau` et `certification` bruts (A1), anomalies, compteurs lues et rejetées par source.
- **Fichiers**
  - Créés : `source/system_sync/sources/professor.py`.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 3 | Lecture seule, sans réseau | `grep -nE "open\([^)]*['\"][wax+]\|urlopen\|socket" source/system_sync/sources/professor.py` | aucune ligne (code 1) | bp:190 |

- **Pré-mortem** : BOM ; CRLF ; accents en NFD ; FIFO et lien symbolique (tester `S_ISREG` avant ouverture, pas de blocage) ; guillemet CSV ouvert qui avale le fichier (numéro de ligne de départ) ; cellule multiligne ; ligne de 10 Mo ; colonnes réordonnées, ajoutées ou renommées (lecture par nom, `c:35`) ; ligne `Codes` ajoutée en tête de carte (`c:160`) ; `|` dans un `` `code` `` non échappé ; fichier modifié pendant la lecture ; lecture incohérente entre fichiers pendant une session `/professor` ; chemin avec espaces ; droits 000 ; volume ×10 pour vérifier que le temps reste linéaire (`bp:191`) ; `auteur` écrit « Louis » ; « à fixer » dans `Intervalle`.
- **Niveau** : builder sonnet/high. Cinq formats, rejets chiffrés, beaucoup de cas limites.

### T4 : client de l'API 42

- **Entrées** : T2, T1 (`.env`), `42-api.md:7-12` (flux, endpoints, 2 requêtes par seconde, 1 200 par heure, jeton de 2 h, pages de 100), `c:22, c:33, c:75, c:114, c:125, c:158`.
- **Sortie** :
  - Flux authorization code avec `state` aléatoire (`secrets`) comparé en temps constant.
  - Serveur de retour sur 127.0.0.1 seulement, un seul callback, délai total borné, fermé ensuite, journal du serveur HTTP désactivé.
  - Jeton gardé en mémoire.
  - Le secret ne figure ni dans le journal ni dans `data/cache/`.
  - `GET /v2/me` (niveau du cursus 21, projets, achievements : liste blanche, `c:33`), puis `GET /v2/achievements?per_page=100` paginé avec plafond de pages et de taille.
  - Limiteur de 2 requêtes par seconde (horloge injectable).
  - Délais bornés et reprise bornée sur 429 et 5xx (`Retry-After`).
  - Cache `data/cache/` écrit atomiquement ; statuts de source `ok`, `cache`, `indisponible`.
- **Fichiers**
  - Créés : `source/system_sync/sources/api42.py`, `EXTERNAL.md` (`bp:294`, valeurs par variable d'environnement, jamais en dur).

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Délai sur chaque appel | `grep -nE "urlopen\(\|HTTPS?Connection\(" source/system_sync/sources/api42*.py` | chaque ligne contient `timeout` | bp:190 |
| 3 | TLS non contourné | `grep -nE "_create_unverified_context\|CERT_NONE\|check_hostname *= *False" source/system_sync/sources/api42*.py` | aucune ligne (code 1) | bp:180 |
| 6 | Réel (consentement dans le navigateur) | non vérifiable par un agent (clic de Louis, jeton de Louis) | à faire au P5 par Louis et le moniteur : `sources[]` api42 = `ok`, niveau 12,44 | c:158 |

- **Pré-mortem** : `localhost` résolu en `::1` alors que le serveur n'écoute qu'en 127.0.0.1 ; redirection 3xx vers un autre hôte (ne pas la suivre) ; `Retry-After` au format date HTTP ; BOM dans le JSON ; jeton expiré en cours de synchronisation (2 h) ; navigateur introuvable (afficher l'URL à copier) ; variables `HTTP_PROXY` ; magasin de certificats absent (échec explicite) ; cache d'un autre compte ; le journal par défaut de `http.server` écrit la ligne de requête, donc `code` et `state` ; traceback d'`urllib` qui contient l'URL avec `code=` ; quota de 1 200 par heure ; navigateur qui rejoue le callback (favicon, double onglet).
- **Niveau** : builder opus/high. OAuth, serveur local et secrets (sécurité), réseau borné.

### T5 : table XP et interpolation

- **Entrées** : T2, T1 (`xp_table` épinglée), `42-api.md:14-28`, `c:61, c:115, c:150`.
- **Faits constatés (11/11/2026)** : le JSON a la forme `{meta, levels:[{level, experience,...}]}`, avec 31 niveaux de 0 à 30, strictement croissants. 12 → 124 446 ; 13 → 145 782 ; 17 → 263 508 ; 21 → 457 632 ; 25 → 777 756 ; 30 → 1 484 070. 124 446 + 0,44 × (145 782 − 124 446) = 133 833,84, soit environ 133 834 (`c:61`).
- **Sortie** : téléchargement avec délai borné, sha256 sur les octets bruts comparé à l'épingle (refus si différent), validation de forme générique (≥ 2 niveaux, niveaux et XP strictement croissants, pas de nombre magique), cache `data/cache/`. XP d'un niveau décimal par interpolation linéaire (statut estime, sources avec URL et commit, `insufficient` hors table). Fonction inverse XP vers niveau (utile à T7, voir A6).
- **Fichiers**
  - Créés : `source/system_sync/sources/xp_table.py`.
  - Modifié : `EXTERNAL.md` (ajout de la dépendance, fichier partagé avec T4).
  - Le fichier réel n'est pas versionné ni recopié (`c:115`).

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 3 | Délais | `grep -nE "urlopen\(" source/system_sync/sources/xp_table.py` | chaque ligne contient `timeout` | bp:190 |

- **Pré-mortem** : arrondi à .5 (le `round` de Python arrondit au pair) ; représentation binaire de 12,44 ; hash sur octets bruts contre texte (CRLF) ; limite de débit de `raw.githubusercontent.com` ; commit supprimé ; `levels` désordonné ; niveaux écrits en chaînes ; BOM ; `data/cache/` jamais suivi par Git.
- **Niveau** : builder sonnet/medium. Petit module, hash et interpolation.

### T16 : catalogue des projets 42 (A4, insérée après T10 le 28/11/2026)

- **Entrées** : A4 (`implementation.md:29`), T5 (`xp_table.py`, mécanisme épinglé), `conception.md:62`, `rules/xp.py:242-280` (`_bases` attend `{slug, name, difficulty}`), `sync.py:485-509` (`None` passé au catalogue).
- **Faits constatés (28/11/2026)** : `https://raw.githubusercontent.com/lucas-ht/42calculator/459eab1b634988167ec2e027ab0e301dde6ac6cd/data/projects_21.json` (dernier commit touchant le fichier, 26/10/2026) ; 146 192 octets ; sha256 `9b378628afe07ae3efed624b7bb57b17e540f5c81ab88086ead765fdd1dbf045` ; forme `{meta: {id, kind, name, slug}, projects: [{id, name, slug, difficulty, completions, duration, created_at, updated_at, exam, parent, children}]}` ; 393 projets, `slug` uniques (`42cursus-libft` 462, `born2beroot` 577), `difficulty` entier partout. Sur les 49 projets validés du cache de Louis : 32 dans le catalogue (somme des `difficulty` 119 187), 17 absents (Piscine, `c-piscine-*`).
- **Sortie** : `load_catalogue(url, commit, sha256, cache_path, *, timeout, max_bytes)` dans `source/system_sync/sources/project_catalogue.py`, qui ne lève jamais et rend `CatalogueResult(status, error, projects)` : `status` `ok`, `cache` ou `unavailable` ; `projects` un tuple de dicts `{slug, name, difficulty}` (ordre du fichier) ou `None`. Table refusée en bloc si `projects` n'est pas une liste non vide, si un élément n'est pas un objet, si `slug` ou `name` n'est pas un texte non vide, si `difficulty` n'est pas un entier non négatif (booléen refusé) ou si un `slug` est en double ; le message nomme `projects[i].champ` et la valeur reçue.
- **Mutualisation (DRY)** : téléchargement sans redirection, plafond de taille, hash des octets bruts, cache atomique et repli sur le cache passent de `xp_table.py` dans `source/system_sync/sources/pinned_file.py`, utilisé par les deux chargeurs ; `xp_table.py` garde son interface publique.
- **Configuration** : section `[projects_catalogue]` (`url`, `commit`, `sha256`) de `config/rules.toml`, placée après le bloc `[calibration]` ; `config.py` contrôle les deux sections par une même fonction (https, commit de 40 hexadécimaux contenu dans l'URL, sha256 de 64 hexadécimaux).
- **Branchement** : `run_sync(..., catalogue_loader=None)` (de la signature de `load_catalogue`, `None` pour le vrai) ; `sync.py` charge le catalogue comme la table XP (journal du statut, avertissement si `error`) et passe `result.projects` à `level42_entity`, `project_entries` et `project_anomalies` à la place de `None` ; un catalogue `unavailable` laisse les XP de base `unmeasurable` (`equivalent_unknown`), l'état s'écrit, code 0.
- **Fichiers**
  - Créés : `source/system_sync/sources/pinned_file.py`, `source/system_sync/sources/project_catalogue.py`.
  - Modifiés : `xp_table.py`, `sync.py`, `config.py`, `config/rules.toml`, `EXTERNAL.md` (dépendance).

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 3 | Délais | `grep -rnE "\.open\(Request" source/system_sync/sources` | chaque ligne contient `timeout` | bp:190 |
| 4 | Pas de doublon | `grep -rnE "def (_download\|_read_cache\|_write_cache\|_fall_back)" source/system_sync/sources` | une seule occurrence de chaque, dans `pinned_file.py` | code.md, Maintenabilité |

- **Pré-mortem** : slug renommé en amont ; commit supprimé ; limite de débit de `raw.githubusercontent.com` ; hash sur octets bruts contre texte (CRLF, BOM) ; les 17 projets de la Piscine, absents du catalogue, laissent l'écart non expliqué `unmeasurable` tant que Louis n'a pas tranché leur traitement (todo.md) ; `sources[]` ne liste pas le catalogue (ni la table XP) ; les XP de base citent `catalogue_42` sans URL ni commit.
- **Niveau** : builder sonnet/medium ; revue sonnet/high. Mécanisme déjà écrit en T5, mais une extraction partagée.

### T17 : projets du cursus 21 seulement (insérée après T16 le 28/11/2026)

- **Entrées** : décision de Louis du 28/11/2026 (ses projets de la Piscine ne comptent pas dans son niveau du 42cursus), `api42_profile.py` (`project_key`, `build_result`), `api42_cache.py` (`CACHE_VERSION`), T4 (la liste blanche retire `cursus_ids`), T16 (le catalogue ne porte que les 32 projets du cursus 21 de Louis).
- **Sortie** : parmi les projets validés de `/v2/me`, `build_result` ne garde que ceux dont `cursus_ids` (liste d'entiers de l'entrée de `projects_users`) contient `CURSUS_ID` ; `project_key` refuse (`malformed_project`, même ligne que l'entrée) toute entrée validée dont `cursus_ids` est absent, n'est pas une liste ou contient autre chose que des entiers (booléen refusé), et ne compte jamais ce projet ; un projet validé hors du cursus 21 est écarté sans anomalie, son compte va au journal (`INFO`) ; `project_record` et `Api42Result` gardent `{id, slug, name, final_mark}` (`cursus_ids` ne sort pas, liste blanche `conception.md:33`) ; `CACHE_VERSION` passe à 2 (un cache de version 1 garde la Piscine : il est refusé comme tout cache de version inconnue).
- **Fichiers**
  - Modifiés : `source/system_sync/sources/api42_profile.py` (dont la mention « (L17) » de la docstring de `build_result`, qui cite un cas de test), `source/system_sync/sources/api42_cache.py`, `EXTERNAL.md` seulement si le texte décrit les projets lus.
  - `sync.py` ne change pas (689 lignes, seuil de 750).

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Aucun cursus en dur | `grep -nE "(==\|in) *\(?21\b" source/system_sync/sources/api42_profile.py` | aucune ligne (code 1) | décision de Louis |
| 3 | Version du cache | `grep -n "^CACHE_VERSION" source/system_sync/sources/api42_cache.py` | `CACHE_VERSION = 2` | décision de Louis |
| 4 | Réel (à la prochaine synchronisation, consentement de Louis) | `PYTHONPATH=source python3 -m system_sync sync` | projets validés lus : 32 au lieu de 49, aucune anomalie `malformed_project` ; sinon `cursus_ids` n'est pas dans `projects_users` : arrêter et le dire à Louis | décision de Louis |

- **Pré-mortem** : `cursus_ids` jamais relevé dans les vraies données (absent : 49 anomalies visibles, jamais un compte silencieux) ; liste contenant `"21"` en texte ou `True` ; projet validé dans deux cursus (`[9, 21]`) compté une fois ; cache de version 1 refusé, donc nouveau consentement à la prochaine synchronisation ; `data/state.js` inchangé tant que `sync` n'est pas rejoué.
- **Niveau** : tester sonnet/medium, builder sonnet/medium, revue sonnet/medium. Changement de 20 lignes dont le brief porte tout le contexte.

### T14 : table des noms en anglais (A27, déplacée après T10 le 28/11/2026)

- **Entrées** : A27, `sync.py` (`_notions_entity`, `_card_entity`, `_anomalies`, l'entité `names` écrite `{"en": {}}`), `output.py` (entité `names` : `en` est une table plate identifiant vers texte ; anomalie `{file, line, kind, detail}`), les cartes de `/professor` (`cartes/*.md`, colonnes Id et Notion) et `notions.md` (titre des notions suivies).
- **Sortie**
  - `config/names-en.toml`, versionné, à quatre tables optionnelles : `[notions]` (identifiant de notion), `[cards]` (identifiant de carte, nom du fichier sans `.md`), `[tiers]` (nom de palier tel que la carte l'expose : `"débutant"`, `"intermédiaire"`, `"avancé"`, `"transcendée"`, entre guillemets), `[certifications]` (code, par exemple `PCEP` ; une valeur identique à la clé est une traduction valide). Valeur : texte de 1 à 200 caractères, sans retour à la ligne ni caractère de contrôle ni tiret cadratin, qui traduit fidèlement le libellé français (termes techniques usuels conservés). Lignes de 95 caractères au plus (`tests/test_architecture.py` contrôle `config/`) : un libellé plus long s'écrit en chaîne multiligne TOML, ouverte par `"""\` et continuée par `\` en fin de ligne. Une table inconnue, une valeur invalide ou un même identifiant dans deux tables rend le fichier invalide.
  - `source/system_sync/names.py` : `load_names(path)` lit le fichier (1 Mo au plus) avec `tomllib` et rend un `NamesResult` (dataclass figée) de champs `status` (`ok` ou `unavailable`), `table` (dict identifiant vers libellé, plat) et `error` (texte : une cause qui nomme le fichier, la ligne quand elle est connue, la table et la clé ; `None` si `ok`) ; `names_entity(result, notions, cards)` prend ce résultat, l'entité `notions` (dict) et la liste des entités de carte (dicts) déjà construites, et rend le couple (`{"en": {identifiant: libellé}}` limité aux identifiants du jour : notions, cartes, paliers des cartes, codes de certification des cartes, sans doublon ; tuple d'objets `Anomaly` de `model.py`) ; les lignes de journal s'écrivent par le `LOGGER` de `names.py` (`logging.getLogger(__name__)`, comme les autres modules).
  - Anomalies : `missing_translation` (fichier `config/names-en.toml`, ligne 1, détail « notion x sans libellé anglais », « carte », « palier » ou « certification » selon le cas), une par identifiant absent, dans l'ordre notions, cartes, paliers, certifications ; fichier absent, illisible ou invalide : `en` vide, une seule anomalie `names_unavailable` (même fichier et ligne 1, détail = cause), journal `WARNING`, la synchronisation continue (la page affiche alors les libellés français, A27). Une clé que `/professor` ne connaît plus est ignorée, son compte va au journal (`INFO`).
  - `sync.py` appelle `names.py` (chemin `config/names-en.toml`, à côté de `rules.toml`), remplace `"names": {"en": {}}` et ajoute les anomalies de `names.py` après celles des autres groupes de `_anomalies` (sans doublon).
  - Table remplie : 929 entrées au 28/11/2026 (891 notions, 19 cartes, 4 paliers, 15 certifications), relevées par script dans `data/state.js` puis traduites d'après la colonne Notion de chaque carte et le titre de `notions.md`.
- **Fichiers**
  - Créés : `config/names-en.toml`, `source/system_sync/names.py`.
  - Modifié : `source/system_sync/sync.py` (689 lignes, seuil de 750 : l'ajout reste sous 720) ; `README.md` seulement si son texte décrit `config/`.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 1 | Aucun identifiant du jour sans traduction (au prochain `sync` réel, consentement de Louis) | `PYTHONPATH=source python3 -m system_sync sync` puis `grep -c '"kind": "missing_translation"' data/state.js` | `0` | A27 |
| 2 | Aucun libellé vide | `grep -nE '= *"" *$' config/names-en.toml` | aucune ligne (code 1) | A27 |
| 3 | Libellés en anglais | `grep -nP '^(\s+\|"[^"]+" *= *").*[àâäçéèêëîïôöûùüÿœ]' config/names-en.toml` | aucune ligne (code 1) | A27 |
| 4 | Aucun tiret cadratin | `grep -nP '\x{2014}' config/names-en.toml source/system_sync/names.py` | aucune ligne (code 1) | redaction |
| 5 | Taille de `sync.py` | `wc -l source/system_sync/sync.py` | au plus 750 | PARTIE B |
| 6 | Entrées de la table | `grep -cE '^("[^"]+"\|[A-Za-z0-9_+.-]+) *= *"' config/names-en.toml` | au moins 929 | A27 |

- **Pré-mortem** : les cartes gagnent des notions chaque jour, donc `missing_translation` réapparaît dès la prochaine notion (attendu : l'anomalie la rend visible, T13 et PM la rejouent) ; carte renommée ou notion renommée (clé orpheline ignorée, identifiant neuf manquant) ; clé à caractères spéciaux (accent, `+`, `.`) sans guillemets ; identifiant de carte égal à un identifiant de notion ou à un code (collision entre tables) ; palier ou certification porté par plusieurs cartes (une seule entrée) ; libellé à guillemets, balise ou `\` (gardé tel quel, la page l'échappe) ; BOM ou octets non UTF-8 ; fichier de plusieurs mégaoctets ; cartes illisibles (aucun identifiant du jour, `en` vide sans anomalie) ; libellés anglais de 698 notions jamais relus par Louis (la revue en échantillonne).
- **Niveau** : tester sonnet/low (cahier des charges explicite), builder sonnet/low (le brief porte tout le contexte), remplissage de la table haiku/medium par carte (fragments dans le scratchpad, fusion et contrôle par le moniteur), revue sonnet/medium.

### T18 : libellés français des notions (insérée après T14 le 28/11/2026)

- **Entrées** : A24 et A27, T3 (`implementation.md:176`, la « Sortie » des cartes ne garde que les identifiants), T10, T14 (table anglaise traduite d'après la colonne Notion des cartes), `professor_markdown.py` (`NOTION_COLUMNS` :30, `cell_of` :121, `read_tier_rows` :264-324, `parse_card` :327-360), `professor.py` (`read_cards` :307), `sync.py` (`_placement` :302, `_notion_entry` :312-323, `_notions_entity` :326-335, `_anomalies` :474-499, `_build_state` :543-590), `output.py` (`_NOTION` :153-161), `names.py` (`names_entity`, `missing_translation`), `tools/snapshot.py:581` (précédent : la carte prime sur `notions.md`), `public/js/section.js:68-81, 213` et `model.js:427-433` (la page lit `notions[id].label`, `shortLabel` coupe avant la première parenthèse, le premier deux-points ou le premier point-virgule, `richText` rend les accents graves en code).
- **Faits constatés (28/11/2026, sur l'état de 12 h 50 et sur les sources de `/professor` du jour)**
  - `sync.py:316` écrit `"label": note.get("title", note_id)` : 698 notions sur 891 ont `label` égal à l'identifiant (celles que seules les cartes citent), 193 ont le titre de `notions.md`. Le lecteur de cartes ne garde pas la colonne Notion : `read_tier_rows` lit `Id` et `Certifications` seulement, et la « Sortie » de T3 n'en dit rien (omission, aucune décision d'exclusion écrite).
  - `_NOTION.label` est un `text` : toute chaîne UTF-8 encodable, vide ou non, sans plafond de longueur, tiret cadratin non contrôlé. Le tiret refusé et le plafond de 200 caractères sont ceux de `names-en.toml` (T14), pas du schéma. Aucun champ neuf n'est nécessaire : `label` suffit, le schéma ne change pas.
  - Sources : 19 cartes, 822 identifiants de carte, tous distincts (aucune anomalie `duplicate_id`) ; 193 lignes de `notions.md`, dont 124 aussi dans une carte et 69 hors carte ; 822 + 69 = 891. Notions sans libellé trouvable dans aucune carte ni dans `notions.md` : 0 ; cellule Notion vide : 0. Dix lignes de `linux-systeme.md` (82 à 91) ont une cellule de moins (colonne Certifications omise), leur cellule Notion est lue à la bonne place.
  - Sur les 124 notions des deux sources, 54 ont le même texte et 70 un texte différent (le titre de `notions.md` ajoute l'objectif et des exemples) ; 19 diffèrent encore après la coupe de `shortLabel`. La table anglaise de T14 suit la colonne de la carte : la règle « carte d'abord » garde le français et l'anglais alignés.
  - Libellés finaux sous cette règle (822 de carte, 69 de `notions.md`) : 891 non vides ; 27 de plus de 200 caractères (maximum 437) ; 275 avec accents graves ; 4 avec `<` ou `>` ; 3 avec `&` ; 1 avec un guillemet droit ; 1 avec `|` (écrit `\|\|` dans la carte `shell`, que le lecteur ne déséchappe pas) ; 1 avec une barre oblique inverse autre que `\|` (`'\0'`) ; aucun tiret cadratin, retour à la ligne, caractère de contrôle ni texte non NFC ; le libellé « Exceptions » sert à deux notions de deux cartes.
  - Consommateurs de `label` : la page (T11, qui part du `public/` de la vitrine : `section.js`, `network.js:170`, `certs.js:120`) ; ni `names.py` (clé = identifiant) ni `tools/mockup_data.py` (son propre analyseur de `/professor`) ne lisent l'état.
- **Sortie**
  - **Lecteur** (`professor_markdown.py`) : chaque carte de `read_cards(...).records` gagne la clé `labels`, dict `{identifiant: (numéro de ligne, texte)}` des seuls identifiants gardés (un identifiant écarté en `duplicate_id` n'y figure pas). Le texte est la cellule de la colonne `Notion` telle que `cell_of` la rend (`""` si la colonne ou la cellule manque), sans interprétation. Aucune anomalie neuve dans le lecteur, `ranks.py` et `network.py` ne lisent pas la clé.
  - **Module** `source/system_sync/notion_labels.py` : `resolve_labels(notions, cards)` avec `notions` la liste des enregistrements de `read_notions(...).records` (clés `id`, `title`, `line`) et `cards` celle des enregistrements de `read_cards(...).records` (clés `id`, `tiers`, `labels`) ; rend le couple (`labels`, `anomalies`) : `labels` dict `{identifiant: texte}` de chaque identifiant de `notions.md` puis de chaque identifiant de carte absent de `notions.md` (l'ordre de `_notions_entity`), texte jamais vide ; `anomalies` tuple d'`Anomaly` de `model.py`. Ne lève jamais : une clé absente, un enregistrement sans `labels` ou une valeur qui n'est pas un texte compte comme un libellé vide. Une ligne `INFO` du `LOGGER` du module (`logging.getLogger(__name__)`) donne les comptes : libellés de carte, de `notions.md`, repli sur l'identifiant.
  - **Règle de choix** (décision de l'analyste, précédent `tools/snapshot.py:581`) : (1) le texte de la première carte de `cards` qui cite l'identifiant, si non vide ; (2) sinon le titre de `notions.md`, si non vide ; (3) sinon l'identifiant lui-même, avec une anomalie. Chaque texte est d'abord nettoyé : `\|` devient `|` (sens GFM d'une cellule de tableau), espaces de bord retirés ; rien d'autre n'est modifié (accents graves, `<`, `&`, guillemets et longueur gardés tels quels, aucune coupe : la page coupe par `shortLabel`). Deux cartes donnant deux textes ne peut pas arriver par le lecteur (la seconde ligne est écartée en `duplicate_id`) ; pour des cartes construites à la main, la première gagne.
  - **Anomalie** `missing_label` : `Anomaly(fichier, ligne, "missing_label", "notion x sans libellé français")`, une par identifiant sans texte dans aucune source, dans l'ordre de `labels`. Fichier et ligne : la ligne de la carte (`cartes/<id de la carte>.md`, numéro de `labels`) si une carte cite la notion, sinon `notions.md` et la ligne de l'enregistrement. L'entité `notions` garde alors `label` égal à l'identifiant (jamais vide, jamais 0) ; aucune autre conséquence sur `anomalies[]` : elle s'ajoute avant celles des noms (`names_anomalies`) sans doublon, `sources[]` ne change pas. Au 28/11/2026, aucune anomalie neuve (0 notion sans libellé).
  - **`sync.py`** : `_build_state` appelle `resolve_labels(notions, cards)` une fois ; `_notions_entity` et `_notion_entry` reçoivent le dict et écrivent `labels[note_id]` à la place de `note.get("title", note_id)` ; `_anomalies` reçoit les anomalies de libellé et les place juste avant celles des noms. Les champs de `notions[]` ne changent pas (14 entités, `schema_version` 1). Après `sync`, plus aucun `label` égal à l'identifiant : 768 libellés changent (698 identifiants et 70 titres de `notions.md` remplacés par le texte de la carte), 123 restent.
  - **Où va le code** : `sync.py` fait 698 lignes (seuil 750) : la logique va dans `notion_labels.py` (80 lignes environ), le seul ajout de `sync.py` est l'import, un appel et les paramètres (au plus 720 lignes). Le lecteur reste sous 750 (`professor_markdown.py` 360 lignes, environ +8, `professor.py` 371 lignes inchangé) mais ne peut pas porter le choix : il lit une source à la fois, le choix croise cartes et `notions.md`.
- **Fichiers**
  - Créé : `source/system_sync/notion_labels.py`.
  - Modifiés : `source/system_sync/sources/professor_markdown.py` (clé `labels` de la carte, docstrings de `read_tier_rows` et `parse_card`), `source/system_sync/sync.py` (698 lignes, ajout limité à 720), `docs/design/conception.md:26` (ligne `notions{}` : ajouter le libellé), `README.md:39` (liste des modules : ajouter `notion_labels.py`).
  - Inchangés : `output.py` (schéma), `names.py`, `professor.py`, `config/`.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 1 | Aucune notion sans libellé français (au prochain `sync` réel, consentement de Louis) | `PYTHONPATH=source python3 -m system_sync sync` puis `grep -c '"kind": "missing_label"' data/state.js` | `0` | todo.md:1, A24 |
| 2 | Plus de libellé égal à l'identifiant ni vide (après le `sync` du critère 1) | `python3 -c "import json; t=open('data/state.js',encoding='utf-8').read(); d=json.loads(t[len('window.SYSTEM_STATE = '):].rstrip().rstrip(';')); n=d['notions']; print(sum(1 for k,v in n.items() if v['label']==k), sum(1 for v in n.values() if not v['label'].strip()), len(n))"` | `0 0 891` (avant la feuille : `698 0 891`) | todo.md:1, contexte « Restrictions » |
| 3 | Libellés sur les sources réelles, sans réseau ni `sync` | `PYTHONPATH=source python3 -c "from pathlib import Path; from system_sync import notion_labels; from system_sync.sources import professor; home=Path.home()/'claude_custom_commands/references'; r=professor.read_professor(home/'professor/suivi', home/'best-practice/historique-ia.csv'); cards=r['cards'].records; labels, notes = notion_labels.resolve_labels(r['notions'].records, cards); print(len(labels), sum(1 for k,v in labels.items() if v==k), len(notes), sum(len(c['labels']) for c in cards))"` | `891 0 0 822` (identifiants du jour, libellés égaux à l'identifiant, anomalies, libellés de carte lus) | todo.md:1 |
| 4 | Aucun `\|` résiduel dans un libellé (après le `sync` du critère 1) | `python3 -c "import json; t=open('data/state.js',encoding='utf-8').read(); d=json.loads(t[len('window.SYSTEM_STATE = '):].rstrip().rstrip(';')); print(sum(1 for v in d['notions'].values() if chr(92)+chr(124) in v['label']))"` | `0` (avant la feuille : `1`) | GFM |
| 5 | Le titre ne se lit plus dans `sync.py` | `grep -n 'get("title"' source/system_sync/sync.py` | aucune ligne (code 1) | code.md, Maintenabilité |
| 6 | Tailles | `wc -l source/system_sync/sync.py source/system_sync/notion_labels.py source/system_sync/sources/professor_markdown.py` | `sync.py` au plus 720, les deux autres au plus 750 | PARTIE B |
| 7 | Aucun tiret cadratin | `grep -nP '\x{2014}' source/system_sync/notion_labels.py source/system_sync/sources/professor_markdown.py` | aucune ligne (code 1) | redaction |

- **Pré-mortem** (par ordre de vraisemblance)
  - Une notion neuve à cellule Notion vide dans une carte : `label` vaut l'identifiant, anomalie `missing_label` visible, la page affiche l'identifiant (T11 traduit la nature `missing_label`, A27).
  - Cellule Notion coupée par un `|` non échappé dans un code (ligne à cellules en trop, anomalie `field_count` déjà levée) : le libellé est gardé tel que lu, tronqué à la barre ; à corriger dans la carte.
  - Libellés de plus de 200 caractères (27 aujourd'hui, maximum 437) : jamais coupés par `sync` (le plafond de 200 est celui de `names-en.toml`), la coupe et le retour à la ligne relèvent de T11 et de `shortLabel`.
  - Texte de carte et titre de `notions.md` qui divergent (70 aujourd'hui) : la carte gagne, le titre plus long de `notions.md` n'est plus lu ; une notion suivie dont la carte a un texte trop pauvre perd son détail (choix à revoir avec Louis si la page en manque).
  - Deux notions au même libellé (« Exceptions ») : accepté, aucune unicité exigée ; deux cartes différentes (`programmation-fonctionnelle`, `php`) ; la page peut les distinguer par la carte (T11).
  - Libellé avec `<`, `>`, `&` ou guillemet (4, 3 et 1 aujourd'hui) : gardé tel quel, la page l'échappe (`textContent`) ; pas de balise interprétée.
  - Une notion citée par deux cartes (aucune aujourd'hui) : la première carte par ordre alphabétique des fichiers gagne (celle qui garde l'identifiant), la seconde est `duplicate_id` ; cartes construites à la main avec le même identifiant deux fois : `_placement` garde la dernière, `resolve_labels` la première (divergence sans effet sur le libellé).
  - Carte sans colonne Notion, ou carte construite à la main sans la clé `labels` : texte vide, repli sur `notions.md` puis l'identifiant, sans exception.
  - Titre de `notions.md` vide : l'ancien code écrivait `""` (champ vide) ; le nouveau replie sur l'identifiant avec anomalie.
  - Accents en NFD, BOM, espaces de bord : espaces retirés, BOM déjà ôté par `load_text`, NFD gardé tel quel (aucun cas aujourd'hui).
  - `linux-bus-usb-hote` (notions.md seul) porte un prénom dans son libellé : l'état est local et ignoré par Git, mais tout export public du libellé exige de le masquer (décision de Louis en attente, voir todo.md).
  - Les libellés changent d'un coup pour 768 notions : le `sync` suivant réécrit `data/state.js` ; une page ouverte sur l'ancien état reste cohérente (`label` seul bouge).
- **Niveau** : tester sonnet/medium (cahier des charges explicite), builder sonnet/low (module de 80 lignes, huit lignes dans le lecteur, le brief porte tout le contexte), revue analyst sonnet/medium (conformité à la fiche, critère 3 rejoué sur les sources réelles, relecture du diff de `sync.py`), correction fixer sonnet/low ; le critère 1 se rejoue au prochain `sync`, par le moniteur et avec le consentement de Louis. Pas d'opus : aucune sécurité ni concurrence, la règle est fixée ici.

**Découpage en feuilles** (même dépendance en chaîne que T14, rien ne se lance en parallèle : un seul agent à la fois)

- T18.a tester (sonnet/medium) : écrit les tests d'après le cahier des charges local, rouges avant le builder pour la bonne raison, et ajuste ceux que la fiche rend faux.
- T18.b builder (sonnet/low) : écrit `notion_labels.py`, la clé `labels` du lecteur et le branchement de `sync.py`, puis les deux lignes de documentation ; la suite complète reste verte.
- T18.c analyst (sonnet/medium) : revue indépendante ; rejoue les critères 3 et 5 à 7 et lit le diff.
- T18.d fixer (sonnet/low) : corrige les points de la revue.
- Après d : le moniteur rejoue les critères 1, 2 et 4 au prochain `sync`, avec le consentement de Louis.

### T6 : rangs

- **Entrées** : T3 (cartes, notions suivies, événements), T1 (conditions de rang en données), `c:43-56, c:88-92, c:146, c:150-152`, `m:156-167` (états), `m:262-274` (niveaux), `m:253` (un niveau validé ne retombe pas).
- **Sortie** : pour chaque carte, un rang (E, D, C, B, A, S, Nation, « aucun rang », insuffisant) avec statut, sources, raison, et la liste des manques pour le rang suivant (ids et état courant). Les rangs sont des types de condition paramétrés dans `rules.toml`, sans `if` par rang (`c:39`).
- **Fichiers**
  - Créés : `source/system_sync/rules/ranks.py`.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 3 | Règles sans source | `grep -rnE "^(from\|import) .*sources" source/system_sync/rules` | aucune ligne (code 1) | c:112 |
| 4 | Pas de rang en dur | `grep -nE "(==\|in) *['\"](E\|D\|C\|B\|A\|S\|Nation)['\"]" source/system_sync/rules/ranks.py` | aucune ligne (code 1) | c:39 |

- **Pré-mortem** : C sans D (A9) ; moitié d'un nombre impair de notions (A9) ; carte d'une seule notion ; l'état « retenue » n'a aucune occurrence réelle, donc le chemin n'est jamais exercé par les données ; ordre « transférée » au-dessus de « retenue » (`c:159`) ; faits contradictoires entre sessions ; carte renommée ; règle de configuration invalide.
- **Niveau** : builder sonnet/high. Fonctions pures, mais plusieurs ambiguïtés à arbitrer (A8, A9).

### T7 : XP Système et calibration

- **Entrées** : T3 (historique, `projets.csv`), T4 (niveau 42, projets 42 validés), T5 (XP du niveau, inverse), `c:58-69, c:93-95, c:141, c:147-149`, `p:64`.
- **Sortie** : `level42` (niveau observé, XP estimée, écart non expliqué = XP déduite du niveau moins somme des XP reçues des projets validés ; XP reçue = XP de base `difficulty` multipliée par la note finale sur 100, statut `estimated`) ; `system` (XP, niveau, détail par origine, calibration) ; `projects[]` ; une ligne de trajectoire par synchronisation ; facteur d'IA par projet.
- **Fichiers**
  - Créés : `source/system_sync/rules/xp.py`, `source/system_sync/rules/calibration.py`.
- **Exemple chiffré fixé** : `demo-perso-a` a un facteur de (1 + 0,5 + 0,5) / 3 = 0,6667 (`lecture` exclue, `c:148`), soit 266,67 XP. `demo-pro-b` a un facteur de 0,0 : valide et compté pour 0. `demo-perso-c` est insuffisant et ne compte pas. `demo-perso-d` est rejeté. XP_sys = XP_42 + 266,67 (arrondi à fixer, A6).

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 3 | Règles sans source | `grep -rnE "^(from\|import) .*sources" source/system_sync/rules` | aucune ligne | c:112 |
| 4 | Réel hors API | non chiffrable sans le jeton de Louis | sans `projets.csv` : Système = 42 seul, calibration « provisoire », `r` = 0 (`c:149`) ; avec le niveau 12,44 : XP_42 = 133 834 | c:93, c:149 |

- **Pré-mortem** : XP_42 = 0 ; arrondis cumulés ; `r` très grand ; XP_sys au-dessus de T(30) ; 90 jours calendaires contre 90 × 24 h (changement d'heure) ; date jj/mm contre mm/jj ; même équivalent 42 utilisé par plusieurs projets ; changement d'équivalence après l'ancrage ; recalibrer deux fois de suite sur les mêmes données doit donner le même ancrage ; format de l'ancrage qui change d'une version à l'autre.
- **Niveau** : builder opus/high. Mathématique de calibration à invariants, plusieurs points sous-spécifiés (A6, A7).

### T8 : titres

- **Entrées** : T4 (niveau, achievements obtenus, liste complète éventuelle), T6 (rangs), T1 (types de titre), `c:71-75, c:142`, `p:65`.
- **Sortie** : `titles[]` avec statut obtenu, non obtenu ou insuffisant, et progression. Le titre « I AM THE ANSWER » (42) est obtenu à un niveau de 25 ou plus. Le titre Système est obtenu quand toutes les cartes sont au rang S. Une carte au rang insuffisant donne le statut « insuffisant », pas « non obtenu » (`c:74`). Une fois obtenu, le titre Système reste acquis (`c:142`).
- **Fichiers**
  - Créés : `source/system_sync/rules/titles.py`.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Règles sans source | `grep -rnE "^(from\|import) .*sources" source/system_sync/rules` | aucune ligne | c:112 |
| 3 | Valeurs réelles (via T10, T12) | voir T12 | titre 42 : 12,44 sur 25, soit 49,76 %, non obtenu, observé ; titre Système : 0 carte S sur 16, non obtenu (aucune carte au rang insuffisant au 11/11/2026) | c:73-74, c:56 |

- **Pré-mortem** : dossier `data/historique/` supprimé alors que le titre était acquis (A7) ; niveau API qui régresse sous 25 après avoir été obtenu (le titre 42 est-il aussi persistant ? A7) ; jeton d'un autre compte ; noms d'achievement localisés ; identifiants d'achievement qui changent.
- **Niveau** : builder sonnet/medium. Règles courtes, la difficulté est la persistance (A7).

### T9 : réseau de compétences

- **Entrées** : T3, T6 (manques par carte, voir A10), `c:77-82, p:50`.
- **Sortie** : nœuds (notions de carte, notions hors carte, cartes, paliers, certifications si des codes sont lisibles), arêtes (notion vers palier, palier vers carte, relations avec type et statut), états (8 états plus « non rencontrée »), points mis en évidence (prérequis fragiles et manques pour le rang suivant).
- **Fichiers**
  - Créés : `source/system_sync/rules/network.py`.
- **Valeurs réelles** : 804 nœuds (682 + 42 + 16 + 64 paliers + 0 certification, faute de ligne `Codes`) ; 746 arêtes d'appartenance (682 + 64) ; relations : 822 arêtes au total si la relation vers `minishell-environnement` (`relations.csv:32`) est gardée, 821 sinon (A13) ; 616 notions « non rencontrées » (682 − 66) ; 8 prérequis fragiles (voir fait 7 pour la lecture retenue).

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Règles sans source | `grep -rnE "^(from\|import) .*sources" source/system_sync/rules` | aucune ligne | c:112 |

- **Pré-mortem** : chaîne de 1 000 prérequis (pas de récursion) ; identifiant de carte égal à un identifiant de notion ; caractères spéciaux dans les ids ; relation dont une extrémité est un identifiant de technique (`techniques.md` n'est pas lu en V1).
- **Niveau** : builder sonnet/medium. Graphe simple, comptes exacts à tenir.

### T10 : commande `sync`

- **Entrées** : T6 à T9, T2 (écriture et validation), T1 (configuration), `c:16, c:112, c:131` ; point `verifier` non rattaché (A11).
- **Sortie** : lit les sources, applique les règles, valide, écrit `data/state.js` de façon atomique, enregistre la ligne de trajectoire dans `data/historique/` (format A7), journalise chaque étape avec niveau et horodatage (`bp:196`). Interface proposée, à valider : `PYTHONPATH=source python3 -m system_sync sync [--env CHEMIN] [--sortie CHEMIN]`.
- **Fichiers**
  - Créés : `source/system_sync/sync.py`, `source/system_sync/__main__.py` (ajouts non listés, A11).

- **Critères**
  - Journal : au moins 8 lignes `AAAA-MM-JJ HH:MM:SS … INFO|WARNING|ERROR`, avec les volumes lus et rejetés par source (`bp:196`).
  - Secret : aucun secret dans la sortie ni dans le journal (`c:114`).
  - Atomicité : sortie invalide, ancien `state.js` identique octet pour octet (`c:107`).
- **Pré-mortem** : deux synchronisations simultanées (verrou) ; interruption (Ctrl-C) entre le temporaire et le remplacement ; horloge ou fuseau ; `data/historique/` volumineux après des mois ; sortie sur un autre disque (`os.replace` entre systèmes de fichiers) ; synchronisation lancée depuis un autre répertoire courant (chemins relatifs).
- **Niveau** : builder sonnet/high. Orchestration, échecs partiels, atomicité.

### T11 : page

- **Entrées** : T2 (schéma), P4 (maquette validée par Louis), `c:107` (`public/`, `textContent`, aucune ressource externe), `c:16` (ouverture en `file://`), `c:30, c:75, bp:193-194, bp:230`. La maquette n'est pas lue ici. Les critères visuels (palette, typographie, espacements, composition) viendront d'elle ; seuls ceux qui découlent de la conception sont fixés.
- **Sortie** : page qui lit `window.SYSTEM_STATE` chargé par un script classique `../data/state.js` (`type="module"` est bloqué en `file://` par Chrome, donc scripts classiques `defer`).
- **Fichiers**
  - Créés : `public/index.html`, `public/css/*.css`, `public/js/*.js` (noms à fixer d'après la maquette).
- **Critères statiques**

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Aucune ressource externe | `grep -rnE "https?://\|//[a-z0-9.-]+\.[a-z]{2,}\|@import" public` | aucune ligne (code 1) | c:107 |
| 3 | Pas d'injection HTML | `grep -rnE "innerHTML\|outerHTML\|insertAdjacentHTML\|document\.write\|eval\(\|new Function" public` | aucune ligne | c:107 |
| 4 | Ouverture en `file://` | `grep -rnE "type=\"module\"\|fetch\(\|XMLHttpRequest\|^import " public` | aucune ligne | c:16 |
| 5 | Mouvement réduit | `grep -rc "prefers-reduced-motion" public/css` | au moins 1 occurrence au total | PRODUCT.md:60 |
| 6 | Clavier (statique) | `grep -rnE "tabindex=\"[1-9]\|<(div\|span)[^>]*onclick" public` | aucune ligne | PRODUCT.md:60 |

- Structure HTML : head, puis scripts `defer`, puis body ; aucun script inline ni dans le body (`bp:230`).
- **Critères manuels, par le moniteur dans Chrome** : après copie de `public/` dans le scratchpad (jamais de remplacement du vrai `data/state.js`). Un agent n'a pas de navigateur.
- **Cas limites (manuels, M1 à M9)**
  - M1 : `window.SYSTEM_STATE` absent, page de repli stylée avec « Chargement impossible » et un bouton « Réessayer » (`bp:247`).
  - M2 : version de schéma inconnue, message avec la version reçue.
  - M3 : état vide, « Aucune donnée disponible » dans chaque section au même emplacement, aucun sélecteur ni compteur vide (`bp:194`).
  - M4 : une seule section manquante, les autres s'affichent (`bp:193`).
  - M5 : valeur « insuffisant » affichée avec sa raison, jamais 0 ni vide.
  - M6 : chaîne piégée affichée littéralement.
  - M7 : parcours complet au Tab, focus visible, Entrée et Espace activent, Échap ferme.
  - M8 : `prefers-reduced-motion: reduce` émulé, aucune animation.
  - M9 : aucune barre de défilement horizontale à aucune largeur (`bp:253`).
- **Pré-mortem** : 724 nœuds et plus de 800 arêtes en rendu (performance) ; `state.js` de plusieurs Mo ; noms très longs ; navigateur sans `matchMedia` ; fichier `state.js` périmé ; texte en NFD.
- **Niveau** : builder opus/high. Fidélité à la maquette, accessibilité, repli par section ; la vérification visuelle revient au moniteur.

### T12 : vérification de bout en bout

- **Entrées** : T10, T11, `c:133, c:56`, `bp:286` (README), `bp:294` (`EXTERNAL.md`).
- **Sortie** : passage sur données réelles hors API, rapport de vérification ; `README.md` finalisé (résumé, sommaire, fonctionnement, architecture, lancement, usage de l'IA en avant-dernière partie, contributeurs en dernière).
- **Fichiers**
  - Modifiés : `README.md`, `EXTERNAL.md` (contrôle).
  - Aucun code de production.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 2 | Synchronisation réelle sans API (`.env` réel, cache API 42 relu, A33) | `PYTHONPATH=source python3 -m system_sync sync --no-api` | `data/state.js` écrit ; api42 « cache » ; sans identifiants ni cache : api42 « indisponible », niveau 42 et Système « non mesurables » avec raison (A17) | c:16, c:56 |
| 3 | Comptes réels | `python3 -c "import json; t=open('data/state.js',encoding='utf-8').read(); d=json.loads(t[len('window.SYSTEM_STATE = '):].rstrip().rstrip(';')); print(len(d['cards']), len(d['relations']), len(d['anomalies']))"` | égaux à un compte refait depuis les sources du jour (A30), chaque nature d'anomalie jugée attendue ou non | c:56, c:30 |
| 4 | Aucun secret suivi | `grep -rlE "^API42_CLIENT_SECRET=.+" --exclude=.env .` | aucun fichier (code 1) | c:39 |
| 5 | Aucune donnée personnelle dans l'état | `grep -niE "email\|phone\|login\|image\|location\|wallet" data/state.js` | chaque ligne trouvée est un libellé de notion ou d'achievement, jamais une donnée personnelle | c:33 |
| 6 | Git propre | `git status --short --ignored` | `data/` et `.env` listés seulement comme ignorés (`!!`), jamais suivis | c:143 |
| 7 | README | `grep -n '^## ' README.md \| tail -2` | « Usage de l'IA » puis « Contributeurs » | bp:286 |
| 8 | Réel avec API | non vérifiable par un agent | par Louis et le moniteur : niveau observé égal à celui de l'intranet, api42 `ok` | c:158 |
| 9 | Page sur données réelles | non vérifiable par un agent (Chrome) | par le moniteur : nombre de cartes et rangs égaux à l'état du jour, statuts visibles (critères M1 à M9 de T11) | c:56 |

- **Pré-mortem** : ajout d'une ligne `Codes` dans une carte récente (`c:160`) ; arrivée du premier fait `niveau` réel (T0) : rang D observé, puis C, A, S ; renommage d'un domaine ; `data/` supprimé entre deux synchronisations (titre acquis perdu, A7).
- **Niveau** : checker sonnet/high. Vérification sans code de production.

---

## 2. Niveaux d'agent

| Tâche | Code (étape 5) | Justification en une ligne |
|---|---|---|
| T1 | sonnet/medium | Structure et configuration, contenu de `rules.toml` à soigner |
| T2 | sonnet/high | Contrat de toute la chaîne, validateur écrit à la main |
| T3 | sonnet/high | Cinq formats, rejets chiffrés, nombreux cas limites |
| T4 | opus/high | OAuth, serveur local, secrets, réseau borné |
| T5 | sonnet/medium | Petit module, hash et interpolation |
| T6 | sonnet/high | Règles pures, plusieurs ambiguïtés à tenir (A8, A9) |
| T7 | opus/high | Calibration à invariants, sous-spécifiée (A6) |
| T8 | sonnet/medium | Règles courtes, persistance à surveiller |
| T9 | sonnet/medium | Graphe simple, comptes exacts |
| T10 | sonnet/high | Orchestration, échecs partiels, atomicité |
| T11 | opus/high | Fidélité à la maquette, accessibilité, repli par section |
| T12 | sans objet | Vérification sans code de production |

## Amendements du 30/11/2026

- **A32, synchronisation dans la V1** (Louis, 30/11/2026 : « c'est le but de cette V1 ») : T13 se déroule avant T12 et T15. Ordre restant : T11 et T13, T12, T15, pré-mortem.
- **A33, `sync --no-api`** : l'API 42 n'est pas consultée et son cache est relu, sans navigateur ; c'est la commande qu'appelle la clôture d'une session `/professor` (A29). Un titre acquis sans fait `titre` donne un avertissement au journal.
- **A34, amende A5** : dans `projets.csv`, journal en ajout seul, la dernière ligne d'un `id` (casse ignorée) fait foi, sans anomalie.
- **A35, source illisible** : `notions.md` ou `projets.csv` au statut `unavailable` donne des valeurs `unmeasurable`, jamais 0 ni « aucun rang » ; une source `absent` garde le traitement d'A5.
- **A36, textes des titres** : `scope` et `condition` vivent dans les tables `[titles.*]` de `config/rules.toml`.


## Fiche T11.4 : page en deux langues (A27, préparée le 30/11/2026)

- **Volume** : environ 382 textes dans `public/js/` (certs 52, status 49, section 48, events 39, adaptateur 28), 45 dans les quatre pages HTML, plus les 35 codes de `REASON_CODES`.
- **Mécanisme** : `strings-fr.js` et `strings-en.js` à clés plates ; `js/i18n.js` chargé avant tout autre script : `t(key, params)`, `tn(key, count, params)` par `Intl.PluralRules`, `translatePage()` sur `data-i18n` et `data-i18n-label` ; choix de langue par `?lang=`, puis `localStorage` (`progression-system:lang`), puis le défaut ; le bouton recharge la page.
- **Pièges** : les libellés français d'état et de palier servent d'identifiants (traduire à l'affichage) ; `dateKey` trie sur jj/mm/aaaa ; `clusterRank` de `network.js` compare le nom français de section à celui de la carte ; les événements sont gardés en texte et dédoublonnés par ce texte (stocker clé et paramètres) ; `title.scope`, `title.condition` et `next_rank.condition` arrivent en français (reconstruire par identifiant ou par rang) ; l'instantané n'a ni `names` ni `reason_code` ; `test_site_static` plafonne 750 lignes par fichier.
- **Découpage** : F0 tester (`tests/public/test_strings.cjs`) ; F1 `i18n.js` et les deux dictionnaires, toutes les clés ; F2a `model.js`, adaptateur, `dom.js` ; puis F2b roue, domaine, certifications, effets ; F2c statut, application, son, démo ; F2d événements ; F2e réseau et scène ; F3 pages HTML et bouton ; F4 clés manquantes et orphelines ; F5 vérification.
- **Critères** : mêmes clés non vides dans les deux dictionnaires ; une clé `reason.<code>` par code ; aucune clé appelée absente ni orpheline ; aucun texte français hors `strings-fr.js` ; pluriels à 0, 1 et 2 ; suites `tests/public` vertes.
- **Choix de Louis (30/11/2026)** : français par défaut ; bouton FR / EN sur chaque page ; en anglais, la raison traduite d'après le code seule, sans détail français ; textes libres de `/professor` (preuve, limite, détail de certification) et données `?demo` gardés en français ; événements déjà enregistrés gardés en français, les nouveaux dans la langue choisie.
- **Décidé par le moniteur** : pages HTML sans texte de repli (A27) ; instantané non traduit, T15 le remplace.


### T15 : publication de la V1 (A31)

- **Décisions de Louis (30/11/2026)**, à ne pas redemander : tous les achievements de 42 avec leurs dates ; noms des projets 42 et XP reçue ; projets perso sous leur nom, projets pro génériques ; preuves, limites et dates publiés (objectifs retirés le 03/12/2026 sur décision de Louis), les textes nouveaux montrés avant le push ; comptes des sources publiés ; garde Git contre les chaînes masquées.

- **Entrées** : A27, A29, A31, `docs/design/vitrine.md` (décisions de Louis, masquage), `output.py` (`PREFIX`, `SCHEMA`, `validate`), `sources/atomic_file.py`, `tools/snapshot_mask.py`, `public/js/data-source.js`, `model.js` (`reasonText`), `state-adapter.js`, les décisions de Louis sur le contenu publié. Aucun agent ne lance la publication sur les données réelles ni ne lit le fichier de masquage.
- **Sortie**
  - **Commande** : `PYTHONPATH=source python3 -m system_sync publish [--state CHEMIN] [--output CHEMIN] [--mask CHEMIN]`, défauts `data/state.js`, `public/state.js`, `tools/snapshot-mask.txt` sous la racine du dépôt. Fonction `publish.run_publish(argv, *, root=None)` (`root` : `Path` de la racine, `None` pour le dépôt) qui rend 0, 1 (refus ou échec) ou 2 (option inconnue). `sync` ne l'appelle jamais ; elle ne fait ni commit ni push.
  - **Ordre des contrôles**, chaque refus en code 1 avec un message sur l'erreur standard qui nomme la cause et le chemin, l'ancien fichier de sortie intact : (1) masque ; (2) état : fichier ordinaire, préfixe `PREFIX`, JSON, `output.validate` sans problème ; (3) au moins une carte et aucune source au statut `unavailable` ; (4) projection et masquage ; (5) fichiers suivis ; (6) écriture.
  - **Masque** (`source/system_sync/mask.py`, repris de `tools/snapshot_mask.py`) : `read_mask(path)` exige un fichier ordinaire en UTF-8 avec au moins une chaîne ; chaque ligne est débarrassée de ses espaces de bord, les lignes vides et celles en `#` sont ignorées, un guillemet ou une barre oblique inverse est refusé avec le numéro de ligne ; `mask_payload(payload, strings)` remplace chaque occurrence, casse ignorée, les plus longues d'abord, par `[masqué]`, revérifie le JSON et rend (texte, nombre) ; erreurs en `MaskError`. Aucun message ne cite une chaîne du masque.
  - **Fichiers suivis** : chaque fichier de `git -C <racine> ls-files -z`, sortie exclue, est lu et cherché casse ignorée ; une occurrence refuse la publication et nomme `fichier:ligne` seulement ; un fichier suivi absent du disque est ignoré ; `git` absent ou en échec refuse la publication.
  - **Liste blanche** (constante `PUBLIC` de `publish.py`, parcourue par une seule fonction ; toute clé absente de la liste n'est pas publiée). « V » désigne une valeur statuée réduite à `value`, `status`, `reason_code` :
    - `meta` : `schema_version` ;
    - `sources[]` : `name`, `status`, `lines_read`, `observed_at` ;
    - `level42` : `level` V, `xp` V, `target_xp` V, `projects[]` (`name`, `xp` V), sans les projets dont `xp.value` vaut 0 ;
    - `system` : `xp` V, `level` V ;
    - `cards[]` : `id`, `name`, `rank` V, `next_rank` (null, ou `rank`, `condition`, `progress` V, `total`), `tiers[]` (`name`, `notions`), `has_certifications`, `certifications[]` (`code`, `notions`, `obtained` V, `obtained_on`, `accessible` V) ;
    - `notions{}` : `label`, `section`, `state` V, `card`, `last_practice` ;
    - `relations[]` : `source`, `target`, `kind`, `status`, `limit`, `proof` ;
    - `projects[]` : seulement les `status` « livré » : `name`, `status`, `xp` V ; le nom d'un projet `pro` devient « Projet pro N » (N à partir de 1, dans l'ordre de l'état) ;
    - `titles[]` : `id`, `name`, `scope`, `condition`, `obtained` V, `progress` V, `target` ;
    - `rules` : `proof_order`, `excluded_states`, `rank_d_threshold`, `cert_threshold`, `target_level` ;
    - `achievements` : `complete` V, `items[]` (`id`, `name`, `description`, `obtained` V, `obtained_on`, `title`) ;
    - `names` : `en`.
    - Jamais publiés : `anomalies`, `trajectory`, tout `sources` et `reason` d'une valeur statuée.
  - **Format** : `window.SYSTEM_STATE = <JSON indent=1, ensure_ascii=False, allow_nan=False>;` et une fin de ligne, écrit par `write_atomic`.
  - **Sortie standard** : « Masqué : N occurrence(s) », comptes des cartes, notions, relations, projets 42, projets perso et pro, achievements obtenus sur le total, date `generated_at` de l'état publié, « Écrit : chemin ».
  - **`__main__.py`** : commande `publish` et ligne d'usage.
  - **`data-source.js`** : `dataScriptFor` rend `../data/state.js` en local (`file:`, `localhost`, `127.0.0.1`, `[::1]`) et `state.js` ailleurs ; `loadPageData` insère dans les deux cas le script, attend son chargement ou son échec, puis appelle `start(adaptState(window.SYSTEM_STATE))` ; `pageData` et la lecture de `window.SYSTEME` disparaissent ; les deux pages ne chargent plus `data.js`. Politique de sécurité inchangée.
  - **`model.js`** : `reasonText` rend en français `reason` s'il existe, sinon la phrase de `reason_code`, comme en anglais ; sans code connu, « raison non fournie ».
  - **Procédure** (section « Publication » du `README.md`, sur demande de Louis seulement) : synchroniser ; `publish` ; critères 3 et 4 ; relire les textes nouveaux du diff de `public/state.js` ; contrôle au navigateur (critère 11) ; commit de `public/state.js` seul (« Publication : données du JJ/MM/AAAA ») ; push ; critère 14. La première publication emporte aussi les commits locaux des pages et attend l'accord de Louis sur le rendu.
- **Contrôles plus stricts que la fiche** (retenus à la revue du 30/11/2026) : noms de fichiers contrôlés par `publish` ; références et étiquettes annotées contrôlées par `--push` ; références de suivi prises en compte seulement s'il n'y a qu'un distant ; objet imbriqué refusé ; numérotation des seuls projets pro livrés ; masque lu en `utf-8-sig`.
- **Limites acceptées** : chaîne en UTF-16, Latin-1 ou forme décomposée non vue ; référence de suivi périmée ou push vers une URL directe ; deux chaînes qui se chevauchent peuvent laisser un fragment ; un mot courant dans le masque abîme les messages de refus.
- **Fichiers**
  - Créés : `source/system_sync/publish.py`, `source/system_sync/mask.py`, `public/state.js` (par la commande, moniteur).
  - Modifiés : `source/system_sync/__main__.py`, `public/js/data-source.js`, `public/js/model.js`, `public/js/dom.js` (commentaire qui cite l'instantané), `public/index.html`, `public/network.html`, `README.md` (aucune ligne ajoutée ni retirée avant la ligne 40), `EXTERNAL.md` (section « GitHub Pages »), `docs/design/vitrine.md`, `docs/design/conception.md` (même nombre de lignes).
  - Supprimés par le moniteur : `tools/snapshot.py`, `tools/snapshot_mask.py`, `public/data.js`.

| # | Critère | Commande exacte | Résultat attendu | Source |
|---|---|---|---|---|
| 1 | Suites vertes (après la première publication) | `PYTHONPATH=source python3 -m unittest discover -s tests -t .` puis `node --test tests/public/*.cjs` | `OK` ; `fail 0` | conventions |
| 2 | Masque obligatoire | `PYTHONPATH=source python3 -m system_sync publish --mask /nonexistent --output /tmp/t15-absent.js; echo $?; ls /tmp/t15-absent.js` | message qui nomme `/nonexistent`, `1`, fichier absent | vitrine |
| 3 | Publication réelle (moniteur) | `PYTHONPATH=source python3 -m system_sync publish` | code 0, « Masqué : N occurrence(s) », comptes, « Écrit : …/public/state.js » | A31 |
| 4 | Ni chemin, ni adresse, ni terme interne | `grep -rnE '/home/\|@[a-z0-9-]+\.[a-z]{2,}' public --exclude-dir=vendor` puis `sh ~/claude_custom_commands/tools/verifier-confidentiel.sh public/state.js`, lancé seul | aucune ligne (code 1) ; aucune sortie | vitrine, ligne 2 |
| 5 | Entités publiées | `python3 -c "import json; t=open('public/state.js',encoding='utf-8').read(); d=json.loads(t[len('window.SYSTEM_STATE = '):].rstrip().rstrip(';')); print(len(d), sorted(set(d)&{'anomalies','trajectory'}))"` | `12 []` | A31 |
| 6 | Aucun champ interne | `grep -cE '^ *"(reason\|rules_fingerprint\|generated_at\|lines_rejected\|equivalent_42\|ia_factor\|base_xp\|unexplained_gap\|calibration\|origins\|missing\|setting\|conditions\|detail\|tier)": ' public/state.js` puis `grep -c '"sources": ' public/state.js` | `0` ; `1` | A31 |
| 7 | Instantané retiré | `git ls-files tools/snapshot.py tools/snapshot_mask.py public/data.js` puis `git grep -nE '(^\|[^-_[:alnum:]])data\.js\|snapshot\.py\|snapshot_mask' -- public source tools README.md .github ':!public/state.js' ':!public/vendor'` | aucune ligne ; aucune ligne (code 1) | A31 |
| 8 | Tailles | `wc -c public/state.js` puis `wc -l source/system_sync/publish.py source/system_sync/mask.py public/js/data-source.js public/js/model.js` | au plus 1 000 000 octets (environ 780 000 au 30/11) ; au plus 750 lignes | PARTIE B |
| 9 | Forme | `grep -nE '.{96,}' source/system_sync/publish.py source/system_sync/mask.py public/js/data-source.js public/js/model.js` puis `grep -nP '\x{2014}' source/system_sync/publish.py source/system_sync/mask.py README.md EXTERNAL.md` | aucune ligne, deux fois | PARTIE B |
| 10 | Début du README en place | `grep -n '^### Règles' README.md` | `38:### Règles` | conventions |
| 11 | Rendu publié avant push (moniteur) | port libre vérifié, `timeout 1800 python3 -m http.server 5621 --bind 127.0.0.2` à la racine ; `http://127.0.0.2:5621/public/index.html` et `network.html`, comparés à `http://127.0.0.1:5621/public/` (port d'un second serveur lié à `127.0.0.1`, 5622) | hôte lu comme « en ligne » : mêmes cartes, rangs, niveaux, comptes ; FR et EN ; console vide ; cinq adresses `?demo` avec l'avis | A27, A31 |
| 12 | Repli | copie de `public/` sans `state.js`, servie sur `127.0.0.2` | « Chargement impossible » et « Réessayer » sur les deux pages | restrictions |
| 13 | Local en `file://` (moniteur) | au plafond de `vitrine.md` : `google-chrome --headless=new --disable-gpu --no-first-run --user-data-dir="$(mktemp -d)" --virtual-time-budget=8000 --dump-dom "file://$PWD/public/index.html" \| grep -c "Chargement impossible"` | `0` avec `data/state.js` présent | c:16 |
| 14 | En ligne (moniteur, après push) | `curl -s 'https://api.github.com/repos/Louis-Cagnion/Solo_leveling/actions/runs?per_page=1'` ; `curl -s https://louis-cagnion.github.io/Solo_leveling/state.js \| sha256sum; sha256sum public/state.js` ; `curl -s -o /dev/null -w '%{http_code}' https://louis-cagnion.github.io/Solo_leveling/data.js` | `completed`, `success` ; empreintes égales (cache jusqu'à 10 minutes) ; `404` ; console vide, aucune requête hors du site | vitrine, lignes 4, 13, 15 |

#### Restrictions et secours de la publication

Types : interface web, script en ligne de commande. Les lignes de la vitrine sur la page publiée (console, largeurs, clavier, ressources externes, WebGL, son, adresse inconnue) restent jouées ; téléphone, zoom et réseau coupé restent écartés.

**Ne doit pas apparaître**
1. Aucune chaîne du fichier de masquage dans le fichier publié ni dans un fichier suivi ; constat : critère 3 en code 0, qui refuse toute occurrence dans un fichier suivi.
2. Aucun champ hors de la liste blanche ; constat : critères 5 et 6.
3. Aucun chemin local, adresse électronique ni terme interne ; constat : critère 4.
4. Aucune publication sans demande de Louis ; constat : après `sync --no-api` sur une copie, empreinte de `public/state.js` identique et aucun commit.
5. Aucun code 0 après un échec ; constat : critère 2.

**Cas particuliers**
6. État absent, mal formé, invalide, sans carte ou avec une source `unavailable` : refus, ancien fichier identique ; constat : `publish --state` sur chaque cas, sha256 avant et après.
7. Écriture interrompue ou dossier non inscriptible : ancien fichier intact, aucun temporaire ; constat : `publish --output` vers un dossier sans droit d'écriture.
8. Visiteur de l'ancien instantané : boîte « Événements » lisible, anciens textes gardés ; constat : critère 11 avec une mémoire `progression-system:visit` écrite sous l'ancien site.
9. Démonstration inchangée ; constat : critère 11.

**Secours**
10. Fichier de masquage absent ou vide : publication refusée, cause nommée ; constat : critère 2.
11. `git` indisponible : publication refusée ; constat : lancer avec un `PATH` sans `git`.
12. `public/state.js` absent ou illisible en ligne : page de repli ; constat : critère 12.
13. API 42 non consultée : cache publié, page « lue en cache » datée ; constat : source `api42` à `cache` dans le fichier publié.
14. GitHub Actions ou Pages en échec : la version précédente reste en ligne et se voit ; constat : critère 14.

- **Pré-mortem** : l'historique Git garde l'instantané et chaque publication ; chaîne du masque présente dans l'historique non contrôlée ; variante non listée (autre graphie, fragment) ; chaîne de masque courte ou présente dans un identifiant (clé renommée, collision) ; texte libre sensible hors masque (seule la relecture du diff le voit) ; table XP indisponible publiée en « non mesurable » (elle n'est pas une source de `sources[]`) ; champ nouveau lu par la page mais absent de la liste blanche (visible seulement en ligne) ; progression mesurée sans total et sans `reason` (texte « total inconnu » en ligne) ; cache de 10 minutes mêlant ancien HTML et nouveau `data-source.js` (page de repli) ; temporaire `.state.js.*` laissé après un arrêt brutal ; état ancien publié sans avertissement ; croissance du dépôt d'environ 800 Ko par publication ; terme de 42 sur la republication de son catalogue ; code mort du pseudo-titre `achievements-42` (`status.js`) et docstrings `window.SYSTEME` ; raisons « non fournie » sous `?demo` en anglais ; projets réels affichés sous `?demo`.
- **Niveau** : tester sonnet/medium, builder sonnet/medium, documentation sonnet/low, revue analyst opus/high (publication de données personnelles), fixer sonnet/medium.

#### Garde Git des chaînes masquées (demande de Louis du 30/11/2026)

- **Commande** : `PYTHONPATH=source python3 -m system_sync check-mask [--mask CHEMIN] (--staged | --message CHEMIN | --push)`, masque par défaut `tools/snapshot-mask.txt` sous la racine du dépôt. Fonction `mask_guard.run_check(argv, *, root=None, stdin=None)` (`root` : `Path`, `None` pour le dépôt ; `stdin` : flux texte, `None` pour l'entrée standard) qui rend 0 (rien trouvé), 1 (occurrence, ou contrôle impossible : masque absent, `git` en échec) ou 2 (options). La lecture du masque et la recherche viennent de `mask.py` (casse ignorée).
  - `--staged` : contenu et nom de chaque fichier ajouté, copié, modifié ou renommé dans l'index.
  - `--message` : fichier du message de commit.
  - `--push` : lit les lignes du hook `pre-push` (référence locale, empreinte locale, référence distante, empreinte distante) et contrôle les messages, noms et contenus de tous les objets envoyés absents du distant, commits intermédiaires compris ; une suppression de branche est ignorée.
  - Un refus nomme `fichier:ligne` ou le commit sur l'erreur standard, jamais la chaîne.
- **Hooks versionnés** : `tools/git-hooks/pre-commit`, `commit-msg` et `pre-push`, scripts `sh` exécutables d'une commande, activés par `git config core.hooksPath tools/git-hooks` (étape documentée dans la section « Configuration » du `README.md`).
- **Restriction 15** : aucun commit ni push portant une chaîne du masque ; constat : sur un dépôt jetable à masque fictif, commit et push refusés, puis acceptés une fois la chaîne retirée de tout l'historique envoyé.
- **Limites** : `--no-verify`, clone sans `core.hooksPath`, variante absente du masque, historique déjà publié.
- **Fichiers créés** : `source/system_sync/mask_guard.py`, `tools/git-hooks/pre-commit`, `commit-msg`, `pre-push` ; modifié : `__main__.py`.

### T21 : fiches des certifications (demande de Louis du 30/11/2026)

- **Décisions de Louis** : chaque certification montre le développé de son sigle quand il y en a un, ce qu'elle atteste une fois obtenue, l'organisme, le format et le prix (les prérequis se lisent déjà par palier) ; les notions d'une certification se distinguent par carte d'origine, sur toutes les certifications.
- **Textes** : dans `public/js/strings-fr.js` et `strings-en.js`, clés `certinfo.<CODE>.name`, `.attests`, `.org`, `.exam` et `.price` pour chaque code (CLA, CLP, CPA, CPP, FCC-BE, SYMF, JSA, JSE, LFCS, LPIC-1, RHCSA, PCAP, PCEP, PCPP1, PCPP2) ; libellés `certs.info.attests`, `certs.info.org`, `certs.info.exam`, `certs.info.price`, `certs.info.missing`. Chaque fait vient de la carte ou de la page officielle de la certification.
- **`model.js`** : `certInfo(code)` rend `{name, attests, org, exam, price}` dans la langue de la page, ou `null` si `certinfo.<code>.name` manque ; `certDomains(data, entry)` rend `[{card, notions}]`, les notions de `entry.cert.notions` groupées par carte d'origine (`data.notions[id].card`) : la carte de l'entrée d'abord, puis les autres dans l'ordre de `data.cards`, puis `card: null` pour une notion sans carte connue ; groupes vides omis, ordre des notions conservé. Les deux fonctions sont exportées.
- **`certs.js`**, fiche au premier plan : sous la ligne d'état, bloc `.cert-info` (nom, puis « atteste », « organisme », « examen », « prix » sous leurs libellés), ou `certs.info.missing` si `certInfo(entry.cert.code)` est `null` ; puis les prérequis groupés par carte, chaque groupe sous un titre `.cert-domain` portant le nom de la carte (`certs.other_domains` sans carte) et son compte « n / N » au seuil des certifications, suivi de ses paliers dépliables ; le titre paraît même pour une seule carte. La portée « domaine » (certification sans notion) ne change pas. La fiche mène à chaque domaine couvert : depuis le statut, un « Ouvrir le domaine » par carte couverte ; depuis un domaine, « Voir parmi les titres » puis les autres cartes couvertes.
- **Contraintes** : aucun texte français hors `strings-fr.js` ; mêmes clés dans les deux dictionnaires ; la fiche défile à la verticale si elle dépasse la fenêtre, sans défilement horizontal ; 95 caractères par ligne, 750 lignes par fichier.
- **Critères** : suites `tests/public` vertes ; les 15 codes ont leurs cinq clés non vides dans les deux langues.

### T20 : achievements en français (demande de Louis du 30/11/2026)

- **Décisions de Louis** : en français, les descriptions des achievements de 42 sont traduites et l'intitulé « Achievements » devient « Succès » partout où la page l'emploie ; les noms des achievements restent ceux de 42 ; la version anglaise ne change pas.
- **`public/js/achievements-fr.js`** (généré par le moniteur) : script classique qui définit `window.ACHIEVEMENTS_FR`, objet `{"<id d'achievement>": "<description en français>"}`, et l'exporte par `module.exports` sous Node. `index.html` et `network.html` le chargent avant `state-adapter.js`.
- **`state-adapter.js`** : en français, la `description` d'un achievement est `ACHIEVEMENTS_FR[id]` si c'est un texte non vide, sinon la description de l'état ; en anglais, toujours celle de l'état ; sans `ACHIEVEMENTS_FR`, aucune erreur.
- **Intitulé** : aucune valeur de `strings-fr.js` ni texte français de `demo.js` ne contient « achievement » ; les clés et `strings-en.js` ne changent pas.
- **Contraintes** : `achievements-fr.js` est un fichier de données : exempt du contrôle des textes français en dur et des plafonds de 750 lignes et de 95 caractères par ligne, soumis aux autres contrôles du site.
- **Critères** : suites `tests/public` vertes.

### T22 : pagination de l'XP par projet (demande de Louis du 30/11/2026)

- **Décisions de Louis** : dans chacun des deux niveaux (42 et Système), « XP par projet » se pagine dès qu'il y a plus de 5 projets qui rapportent de l'XP ; la pagination ne se voit que liste dépliée.
- **`model.js`** : `pageSlice(total, size, requested)` rend `{page, pages, start, end}` : `pages` vaut au moins 1 ; `page` est `requested` ramené entre 1 et `pages`, 1 si `requested` n'est pas un entier écrit en chiffres ; `start` et `end` sont les indices de début (compris, à partir de 0) et de fin (exclue) de la page. Exportée.
- **`status.js`** : au-delà de 5 projets, la liste dépliée montre 5 projets, dans l'ordre actuel, puis un `<nav>` nommé : « Précédent », un bouton par page (la page courante porte `aria-current="page"`), « Suivant », et le compte « 6 à 10 sur 19 » ; « Précédent » et « Suivant » sont désactivés aux bornes ; le focus reste sur un contrôle utilisable après un changement de page. Jusqu'à 5 projets, ni `<nav>` ni compte.
- **Adresse** : la page courante s'écrit dans la requête, `xp42` pour le niveau 42 et `xpsys` pour le Système, par `history.replaceState` (aucun nouveau rendu, fragment et autres paramètres gardés, paramètre retiré à la page 1) ; à l'ouverture, un paramètre présent déplie la liste à cette page.
- **Contraintes** : textes dans les deux dictionnaires ; cibles d'au moins 24 px ; les boutons passent à la ligne, sans défilement horizontal.
- **Critères** : suites `tests/public` vertes.
