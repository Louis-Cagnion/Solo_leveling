# Solo_leveling

Tableau de bord personnel de progression en programmation, dans l'esprit de *Solo Leveling* et de l'école 42 : niveaux, rangs, titres et réseau 3D des notions. Il s'appuie sur le suivi d'apprentissage de `/professor` et sur l'API 42, et distingue ce qui est observé, estimé, insuffisant pour conclure ou non mesurable. La page s'ouvre en local sur les données synchronisées, et une [vitrine en ligne](https://louis-cagnion.github.io/Solo_leveling/) en publie un instantané.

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
- La boîte « Événements », qui compare la visite à la précédente.
- L'adresse `index.html?demo` montre des données fictives pour juger les effets.
- Un écran tactile sans souris (téléphone, tablette) est renvoyé vers `unsupported.html` : la page vise l'ordinateur.

En local (`file://`, `localhost`, `127.0.0.1`, `[::1]`), la page lit `data/state.js`, sans repli sur l'instantané : un fichier absent, illisible ou de schéma inconnu affiche un message d'échec et un bouton pour réessayer. Ailleurs, elle lit `public/data.js`.

Le détail des règles se trouve dans `docs/design/conception.md`.

## Architecture

Python 3.12 avec la bibliothèque standard seulement ; pages en HTML, CSS et JavaScript sans paquet npm, avec three.js copié dans `public/vendor/`.

```
config/
  rules.toml           états, rangs, taux d'IA, calibration, titres, fichiers épinglés
  names-en.toml        noms anglais des domaines, paliers, notions et certifications
source/system_sync/
  __main__.py          point d'entrée de `python3 -m system_sync`
  sync.py              commande `sync` : lectures, écritures, journal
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
  *.html               index, network, unsupported, 404
  data.js              instantané de la vitrine
  js/, css/            scripts et styles ; textes dans js/strings-fr.js et strings-en.js
  fonts/, vendor/      polices et three.js, avec leurs licences
  favicon.svg
tools/
  snapshot.py          génère public/data.js depuis le suivi (lecture seule)
  snapshot_mask.py     masque des chaînes dans l'instantané
  sound_partials.py    génère public/js/sound-data.js (ffmpeg, enregistrements locaux)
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

En anglais, les noms de domaines, de paliers, de notions et de certifications viennent de `config/names-en.toml`, exportés par `sync` ; un nom sans traduction reste en français. L'instantané en ligne ne porte pas ces noms : ils y restent en français, comme les textes libres de `/professor` et les données de `?demo`.

## Publication

La vitrine affiche l'instantané `public/data.js`, rafraîchi à la demande, jamais de lui-même ; `data/state.js` n'est pas publié. GitHub Actions déploie tout `public/`, pages comprises, à chaque push sur `main` qui touche ce dossier ou le workflow (source de Pages : « GitHub Actions »).

1. `python3 -I tools/snapshot.py` : code 0, comptes affichés et « Masqué : N occurrence(s) » avec N au moins égal à 1. Le fichier local `tools/snapshot-mask.txt` (une chaîne par ligne, ignoré par Git) doit exister : sans lui, l'identifiant 42 de Louis serait publié.
2. `grep -rnE '/home/|@[a-z0-9-]+\.[a-z]{2,}' public --exclude-dir=vendor` sans ligne, puis `sh ~/claude_custom_commands/tools/verifier-confidentiel.sh public/data.js` sans sortie.
3. Commit de `public/data.js` seul (« Vitrine : instantané des données du JJ/MM/AAAA »), puis push.
4. État du déploiement : `curl -s 'https://api.github.com/repos/Louis-Cagnion/Solo_leveling/actions/runs?per_page=1'` doit donner `completed` et `success` ; le cache de GitHub Pages peut garder l'ancienne version jusqu'à 10 minutes.

## Usage de l'IA

Le cadrage, le plan, les recherches et le code sont produits avec Claude Code (mode `/best-practice`), sous la validation de Louis.

## Contributeurs

- Louis Cagnion
