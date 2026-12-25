# Solo_leveling

Tableau de bord personnel de progression en programmation, dans l'esprit de *Solo Leveling* et de l'école 42 : niveaux, rangs, titres et réseau 3D des notions. Il s'appuie sur le suivi d'apprentissage de `/professor` et sur l'API 42, et distingue ce qui est observé, estimé, insuffisant pour conclure ou non mesurable. La page s'ouvre en local sur les données synchronisées, et une [vitrine en ligne](https://louis-cagnion.github.io/Solo_leveling/) montre les données publiées à la demande.

## Sommaire

- [Fonctionnement](#fonctionnement)
- [Architecture](#architecture)
- [Configuration](#configuration)
- [Lancement](#lancement)
- [Langues](#langues)
- [Publication](#publication)
- [Usage de l'IA](#usage-de-lia)
- [Contributeurs](#contributeurs)

## Fonctionnement

La commande `sync` lit les sources, applique les règles de `config/rules.toml`, puis écrit `data/state.js`, que la page affiche en local.

### Sources, lues sans être modifiées

- **Suivi de `/professor`** : cartes, notions, relations, événements et projets perso ou pro (`projets.csv`).
- **Historique d'usage de l'IA** : `historique-ia.csv`.
- **API 42** : niveau, projets validés et achievements.
- **Table XP et catalogue des projets 42** : fichiers de `42calculator`, épinglés par commit et sha256 (voir `EXTERNAL.md`).

### Valeurs

Chaque valeur porte un statut, avec ses sources ou la raison de l'absence de mesure.

| Statut | Sens |
|---|---|
| observée | lue telle quelle dans une source |
| estimée | issue d'une règle qui contient une hypothèse |
| insuffisante | conditions ou seuils de prudence non atteints |
| non mesurable | donnée ou source absente : aucune valeur |

### Règles

- **Rangs** : un rang par domaine (aucun, E, D, C, B, A, S, puis Nation) et ce qui manque pour le suivant.
- **Projets 42** : l'XP reçue d'un projet validé est son XP de base multipliée par la note finale sur 100 (estimée).
- **Niveau Système** : l'XP 42, plus celle des projets perso et pro (XP de base du projet 42 équivalent, réduite selon la part de l'IA), calibrée vers le niveau 25.
- **Titres** : « I AM THE ANSWER » en version 42 (niveau 25) et Système (rang S sur toutes les cartes), à côté des achievements 42.
- **Anomalies** : lignes rejetées ou suspectes, prérequis fragiles et traductions manquantes sont listés dans l'état.

### Page

- La roue des domaines, les paliers, les certifications et le statut (`index.html`).
- Le réseau 3D des notions et de leurs relations (`network.html`).
- Téléphones et tablettes ouvrent la même page : sous 1 100 px la barre du haut se replie en un menu, les cibles tactiles font 44 px au moins, et sous 620 px les quatre paliers d'un domaine ont la même taille, les plus grands se paginant.
- La boîte « Événements », qui compare la visite à la précédente. Le réglage « Synchronisation » partage cette mémoire entre navigateurs : une clé personnelle, collée une fois par navigateur, la relie au Worker (`EXTERNAL.md`). La page s'affiche d'abord avec la mémoire locale ; l'annonce des nouveautés attend le Worker 3 s au plus, puis la page marche comme sans clé.
- L'adresse `index.html?demo` montre des données fictives pour juger les effets.

En local (`file://`, `localhost`, `127.0.0.1`, `[::1]`), la page lit `data/state.js` ; ailleurs, elle lit `public/state.js`, le fichier publié. Un fichier absent, illisible ou de schéma inconnu affiche « Chargement impossible » et un bouton « Réessayer ».

Le détail des règles se trouve dans `docs/design/conception.md`.

## Architecture

Python 3.12 avec la bibliothèque standard seulement ; pages en HTML, CSS et JavaScript sans paquet npm, avec three.js copié dans `public/vendor/` ; seul `worker/` a des outils npm (build de son déploiement).

```
config/
  rules.toml           états, rangs, taux d'IA, calibration, titres, fichiers épinglés
  names-en.toml        noms anglais des domaines, sections, paliers, notions et certifications
source/system_sync/
  __main__.py          point d'entrée de `python3 -m system_sync`
  sync.py              commande `sync` : lectures, écritures, journal
  publish.py           commande `publish` : liste blanche et écriture de `public/state.js`
  mask.py              lecture du fichier de masquage, recherche et masquage
  mask_guard.py        commande `check-mask`, appelée par les hooks Git
  state_builder.py     construction de l'état
  config.py            contrôle de `rules.toml` et de `.env`
  model.py, output.py  valeur statuée, anomalie ; schéma et écriture de `state.js`
  names.py             lecture de `names-en.toml`
  notion_labels.py     libellés français des notions
  interpolation.py     interpolation linéaire entre points
  sources/             professor*.py (suivi), api42*.py (API 42), achievement_dates.py,
                       xp_table.py, project_catalogue.py, pinned_file.py, atomic_file.py
  rules/               xp.py, calibration.py, ranks.py, titles.py, network.py, guard.py
public/                site publié par GitHub Pages
  *.html               index, network, 404
  state.js             données publiées, écrites par `publish`
  js/, css/            scripts et styles ; textes dans js/strings-fr.js et strings-en.js
                       succès de 42 en français dans js/achievements-fr*.js (générés)
  fonts/, vendor/      polices et three.js, avec leurs licences
  favicon.svg
worker/                Worker Cloudflare de la mémoire des visites (src/index.js), config du déploiement
tools/
  git-hooks/           pre-commit, commit-msg, pre-push : refusent les chaînes masquées
  snapshot-mask.txt    chaînes à masquer, fichier local ignoré par Git
  sound_partials.py    génère les données des sons de la page (ffmpeg, fichiers locaux)
.github/workflows/pages.yml  déploiement de public/
docs/                  specification.md, plan.md, design/, research/
data/                  données générées, ignorées par Git
mockups/               maquettes de référence, non versionnées
.env.example           variables à renseigner dans `.env`
EXTERNAL.md            dépendances externes
PRODUCT.md             contexte produit
```

## Configuration

Copier `.env.example` en `.env` à la racine, puis renseigner les variables.

| Variable | Contenu |
|---|---|
| `PROFESSOR_SUIVI_DIR` | dossier du suivi de `/professor` (obligatoire, doit exister) |
| `IA_HISTORY_CSV` | fichier `historique-ia.csv` (obligatoire) |
| `API42_CLIENT_ID` | identifiant de l'application OAuth 42 (facultatif) |
| `API42_CLIENT_SECRET` | secret de cette application (facultatif) |
| `API42_CALLBACK_PORT` | port local du retour OAuth, de 1024 à 65535 (facultatif) |

- Chaque ligne s'écrit `CLE=valeur` : une variable inconnue est refusée, et une valeur garde tout ce qui suit `=`, `#` compris.
- Le fichier `.env` ne se versionne jamais ; `chmod 600 .env` est conseillé.
- La création de l'application 42 est décrite dans `EXTERNAL.md`.

### Dates des achievements (facultatif)

L'API 42 ne donne pas la date d'obtention d'un achievement. Le fichier `data/achievement_dates.json`, rempli à la main depuis l'intranet, la fournit :

```json
{"items": [{"id": 1, "obtained_on": "2026-01-31"}]}
```

Sans ce fichier, les achievements restent sans date. Un fichier mal formé ou une entrée invalide est signalé au journal et ignoré.

### Chaînes masquées et hooks Git

Le fichier local `tools/snapshot-mask.txt`, ignoré par Git, liste les chaînes à ne jamais publier, par exemple un identifiant : une par ligne, en UTF-8, au moins une. Les espaces de bord sont retirés, les lignes vides ou commençant par `#` sont ignorées, un guillemet ou une barre oblique inverse est refusé. La recherche ignore la casse.

Activer les hooks versionnés dans chaque clone :

```sh
git config core.hooksPath tools/git-hooks
```

Ils refusent un commit ou un push dont un contenu, un nom de fichier ou un message porte une chaîne masquée, ainsi que lorsque le contrôle est impossible (masque absent, échec de `git`). Le refus nomme `fichier:ligne` ou le commit, jamais la chaîne. Leur contrôle est la commande `check-mask` :

```sh
PYTHONPATH=source python3 -m system_sync check-mask [--mask CHEMIN] (--staged | --message CHEMIN | --push)
```

| Option | Effet |
|---|---|
| `--staged` | contrôle le contenu et le nom des fichiers ajoutés, copiés, modifiés ou renommés dans l'index |
| `--message CHEMIN` | contrôle le fichier du message de commit |
| `--push` | contrôle les messages, noms et contenus des objets envoyés et absents du distant, d'après les lignes du hook `pre-push` ; une suppression de branche est ignorée |
| `--mask CHEMIN` | autre fichier que `tools/snapshot-mask.txt` |

Codes de retour : 0 si rien n'est trouvé, 1 pour une occurrence ou un contrôle impossible, 2 pour une erreur d'options. Ne sont pas couverts : `--no-verify`, un clone sans `core.hooksPath`, une variante absente du masque et l'historique déjà publié.

## Lancement

Depuis la racine du dépôt :

```sh
PYTHONPATH=source python3 -m system_sync sync
```

Avec les identifiants de l'API 42, la commande ouvre la page de consentement dans le navigateur ; elle écrit ensuite `data/state.js`. Sans identifiants ou après un échec de l'API, elle relit le cache ; sans cache, les valeurs de l'API sont non mesurables et le reste de l'état est écrit.

| Option | Effet |
|---|---|
| `--no-api` | ne consulte pas l'API 42 : son cache est relu, sans navigateur ni réécriture ; la table XP et le catalogue restent chargés |
| `--env CHEMIN` | autre fichier que `.env` |
| `--sortie CHEMIN` | autre fichier que `data/state.js` ; caches, trajectoire et dates des achievements suivent son dossier |

- Les caches vivent dans `data/cache/`, la trajectoire (une ligne par synchronisation) dans `data/history/`.
- Codes de retour : 0 si l'état est écrit, 2 pour une option inconnue, 130 pour une interruption, 1 pour toute autre erreur.

### Ouvrir la page

Ouvrir `public/index.html` dans un navigateur d'ordinateur (`file://`). Après une nouvelle synchronisation, recharger la page.

### Synchronisation depuis `/professor`

La clôture d'une session `/professor` qui écrit le suivi lance `sync --no-api`, selon une règle du dépôt des commandes. Elle n'écrit que `data/` : aucun commit, push ni publication.

## Langues

La page s'affiche en français par défaut ou en anglais, au choix par le bouton « FR / EN » ou par `?lang=fr` et `?lang=en` dans l'adresse ; le navigateur mémorise le choix du bouton.

En anglais, les noms de domaines, de sections, de paliers, de notions et de certifications viennent de `config/names-en.toml`, exportés par `sync` et publiés ; un nom sans traduction reste en français. La raison d'une mesure absente est traduite d'après son code seul. Les textes libres de `/professor`, les événements déjà enregistrés en français et les données de `?demo` restent en français.

## Publication

La vitrine affiche `public/state.js`, publié sur demande de Louis seulement : `sync` ne publie rien, et `publish` ne fait ni commit ni push. GitHub Actions déploie tout `public/`, pages comprises, à chaque push sur `main` qui touche ce dossier ou le workflow.

### Commande `publish`

```sh
PYTHONPATH=source python3 -m system_sync publish [--state CHEMIN] [--output CHEMIN] [--mask CHEMIN]
```

| Option | Fichier | Défaut, sous la racine du dépôt |
|---|---|---|
| `--state CHEMIN` | état lu | `data/state.js` |
| `--output CHEMIN` | fichier écrit | `public/state.js` |
| `--mask CHEMIN` | chaînes à masquer | `tools/snapshot-mask.txt` |

- Seuls les champs d'une liste blanche (constante `PUBLIC` de `publish.py`) sont publiés : ni les anomalies, ni la trajectoire, ni les sources et la raison libre de chaque valeur.
- La liste comprend les achievements 42 et leurs dates, les noms des projets 42 et l'XP reçue, les preuves, limites et dates, et les comptes des sources. Parmi les projets perso et pro, seuls les livrés paraissent ; un projet pro devient « Projet pro N ».
- Les références de session du suivi (`S22/notion/M3`) sont retirées des preuves et des limites des relations ; sans texte lisible restant, rien n'est publié pour ce champ.
- Chaque chaîne masquée devient `[masqué]`.
- La commande refuse de publier si le masque est inutilisable, si l'état est invalide, sans carte ou avec une source `unavailable`, ou si un fichier suivi par Git (hors fichier de sortie) porte une chaîne masquée. L'ancien fichier reste alors intact.
- Codes de retour : 0 si le fichier est écrit, 1 pour un refus ou un échec, 2 pour une option inconnue.

### Procédure

Depuis la racine du dépôt, en s'arrêtant au premier résultat inattendu.

1. Synchroniser.

   ```sh
   PYTHONPATH=source python3 -m system_sync sync
   ```

2. Publier : code 0, « Masqué : N occurrence(s) », comptes, date de l'état et « Écrit : chemin ».

   ```sh
   PYTHONPATH=source python3 -m system_sync publish
   ```

3. Chercher chemins locaux, adresses électroniques et termes internes : aucune ligne pour la première commande (code 1), aucune sortie pour la seconde, lancée seule.

   ```sh
   grep -rnE '/home/|@[a-z0-9-]+\.[a-z]{2,}' public --exclude-dir=vendor
   ```

   ```sh
   sh ~/claude_custom_commands/tools/verifier-confidentiel.sh public/state.js
   ```

4. Indexer le fichier, puis relire les textes nouveaux.

   ```sh
   git add public/state.js
   git diff --cached public/state.js
   ```

5. Contrôler au navigateur, ports vérifiés libres, chaque serveur dans son terminal.

   ```sh
   timeout 1800 python3 -m http.server 5621 --bind 127.0.0.2
   ```

   ```sh
   timeout 1800 python3 -m http.server 5622 --bind 127.0.0.1
   ```

   Comparer `http://127.0.0.2:5621/public/index.html` et `network.html`, lus comme « en ligne », aux mêmes pages sous `http://127.0.0.1:5622/public/` : mêmes cartes, rangs, niveaux et comptes, en français et en anglais, console vide, et avis de démonstration sur les cinq adresses `?demo`, `?demo=over#/status`, `?demo=events`, `?demo=red` et `?demo=red-all`.

6. Commiter `public/state.js` seul, avec la date des données, puis pousser.

   ```sh
   git add public/state.js
   git commit -m "Publication : données du JJ/MM/AAAA" public/state.js
   git push
   ```

7. Contrôler le déploiement : `completed` et `success`, puis empreintes égales (le cache de GitHub Pages peut garder l'ancienne version jusqu'à 10 minutes), console vide et aucune requête hors du site.

   ```sh
   curl -s 'https://api.github.com/repos/Louis-Cagnion/Solo_leveling/actions/runs?per_page=1'
   curl -s https://louis-cagnion.github.io/Solo_leveling/state.js | sha256sum; sha256sum public/state.js
   ```

## Usage de l'IA

Le cadrage, le plan, les recherches et le code sont produits avec Claude Code (mode `/best-practice`), sous la validation de Louis.

## Contributeurs

- Louis Cagnion
