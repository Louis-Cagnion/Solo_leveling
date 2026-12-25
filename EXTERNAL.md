# Dépendances externes

`sync` lit le niveau, les projets et les achievements de l'utilisateur dans l'API de l'intranet 42. Ce fichier décrit la connexion, les requêtes envoyées et leurs limites, la table XP et le catalogue de projets lus à distance, l'hébergement du site sur GitHub Pages et le Worker Cloudflare de la mémoire des visites. Aucune valeur réelle n'y figure : les identifiants vivent dans `.env`, ignoré par Git.

## API de l'intranet 42

### Connexion

- Flux OAuth 2 « authorization code » : chaque synchronisation configurée, sans `--no-api`, ouvre la page de consentement dans le navigateur ; un serveur local reçoit le code, que `sync` échange contre un jeton. `sync --no-api` ne contacte pas l'API et relit son cache.
- Application à créer sur l'intranet 42, avec l'URI de redirection `http://127.0.0.1:<port>/callback` (127.0.0.1, jamais `localhost`), où `<port>` est la valeur de `API42_CALLBACK_PORT`.
- Le serveur de retour n'écoute que sur 127.0.0.1 et accepte un seul retour dont le `state` est égal. Il sert chaque connexion dans son propre fil, avec un délai de 5 s par opération du socket : une préconnexion muette du navigateur ne bloque pas le vrai retour. Il attend 120 s au total, qu'aucune connexion lente ne prolonge, puis ferme le port et coupe les connexions encore ouvertes.
- Le jeton (valable 2 h) reste en mémoire : il n'est jamais écrit, ni journalisé, ni réutilisé d'une synchronisation à l'autre.

### Variables d'environnement

| Variable | Contenu |
|---|---|
| `API42_CLIENT_ID` | identifiant (UID) de l'application 42 |
| `API42_CLIENT_SECRET` | secret de l'application 42, jamais journalisé |
| `API42_CALLBACK_PORT` | port local du serveur de retour, de 1024 à 65535 |

Les trois sont facultatives : si l'une manque, `sync` relit le cache, sinon la source passe `unavailable` avec un message qui nomme chaque variable en cause.

### Requêtes types

| Requête | Contenu | Usage |
|---|---|---|
| `GET /oauth/authorize?client_id&redirect_uri&response_type=code&state` | ouverte dans le navigateur | consentement |
| `POST /oauth/token` | formulaire `grant_type=authorization_code`, `client_id`, `client_secret`, `code`, `redirect_uri` | jeton |
| `GET /v2/me` | en-tête `Authorization: Bearer <jeton>` | niveau du cursus 21, `projects_users`, `achievements` obtenus |
| `GET /v2/achievements?per_page=100&page=N` | idem, de la page 1 à la première incomplète | liste complète des achievements |

Chaque requête envoie l'en-tête générique `User-Agent: progression-system-sync/1.0` (aucune donnée personnelle) : sans lui, le pare-feu du service refuse la requête (HTTP 403, erreur 1010).

Base : `https://api.intra.42.fr`, TLS vérifié par le magasin de certificats du système ; aucune redirection n'est suivie.

### Limites et repli

- Débit : 2 requêtes par seconde au plus (limiteur), pour un quota observé de 1 200 par heure ; une synchronisation en envoie au moins 3 (jeton, profil, puis une page par centaine d'achievements).
- Chaque requête : délai de 10 s sur chaque opération du socket (connexion, puis chaque lecture), qui ne borne donc pas la durée totale d'une réponse lente ; corps de 5 Mo au plus ; liste complète lue sur 20 pages au plus ; 429 et 5xx repris 2 fois, après `Retry-After` plafonné à 10 s ; 401, 403 et 404 jamais repris.
- Les variables `HTTPS_PROXY` et `HTTP_PROXY` de l'environnement sont suivies ; une valeur mal formée donne une erreur de requête, puis le repli sur le cache.
- Seuls le niveau, les projets validés du cursus 21 (`id`, `slug`, `name`, `final_mark`) et les achievements (`id`, `name`, `description`, obtenu ou non) sont gardés ; aucun champ personnel de `/v2/me`.
- Après une lecture réussie, le résultat est écrit atomiquement dans le cache JSON passé en `cache_path` (le dossier `data/` est ignoré par Git). En cas d'échec, le cache est relu (statut `cache`), sinon la source est `unavailable`.
- `/v2/achievements` refusé : seuls les achievements obtenus restent, avec la raison `full_list_unavailable` (« liste complète indisponible »).
- L'API ne donne pas la date d'obtention d'un achievement : un fichier local facultatif `data/achievement_dates.json` (`{"items": [{"id": ..., "obtained_on": "AAAA-MM-JJ"}]}`, relevé sur la page « Achievements » de l'intranet) la fournit.

### Code concerné

- `source/system_sync/sources/api42.py` : `authorization_url`, `RateLimiter`, `Api42Client`, `read_api42`, `read_cached` (relecture du cache seul, `sync --no-api`).
- `source/system_sync/sources/api42_server.py` : `CallbackServer`, serveur de retour OAuth.
- `source/system_sync/sources/api42_profile.py` : extraction en liste blanche de `/v2/me` et de la liste complète (`Api42Result`).
- `source/system_sync/sources/api42_cache.py` : écriture et relecture du cache.

## Table XP de 42calculator

### Source

La table XP (niveau vers XP) vient du dépôt GPL-3.0 `lucas-ht/42calculator`, lue à distance et jamais copiée dans le dépôt. L'hôte est `raw.githubusercontent.com`, en HTTPS vérifié par le magasin de certificats du système, sans identifiant ni jeton.

L'adresse, le commit et le sha256 sont épinglés dans la section `[xp_table]` de `config/rules.toml` (`url`, `commit`, `sha256`) : changer de version de la table se fait en changeant ces trois valeurs ensemble.

### Requête type

| Requête | Contenu | Usage |
|---|---|---|
| `GET /lucas-ht/42calculator/<commit>/data/experience_21.json` | aucun en-tête particulier | table `{meta, levels: [{level, experience}]}` |

### Limites et repli

- Aucune redirection n'est suivie : toute réponse 3xx est un échec.
- Chaque requête : délai de 10 s sur chaque opération du socket (connexion, puis chaque lecture), qui ne borne donc pas la durée totale d'une réponse lente ; corps de 1 Mio au plus, refusé dès l'annonce de `Content-Length` ou à la lecture.
- Le sha256 des octets bruts reçus doit égaler l'épingle, puis la forme est validée : au moins 2 niveaux entiers, niveaux et XP strictement croissants.
- Après un succès, les octets reçus sont écrits atomiquement en 0600 dans le cache passé en `cache_path` (dossier `data/`, ignoré par Git). Après un échec (réseau, HTTP, taille, hash différent, forme), le cache est relu avec les mêmes contrôles, hash épinglé compris : statut `cache`, et `error` nomme la cause. Un hash différent ne réécrit jamais le cache.
- Sans cache valide, la source est `unavailable` et l'XP cible reste `unmeasurable` (code `xp_table_unavailable`).

### Code concerné

- `source/system_sync/sources/xp_table.py` : `load_xp_table`, `XpTable`, `XpTableResult`, `xp_for_level`, `level_for_xp`.
- `source/system_sync/sources/pinned_file.py` : `load_pinned`, téléchargement, hash, cache et repli partagés avec le catalogue des projets 42.

## Catalogue des projets 42 de 42calculator

### Source

Le catalogue des projets du cursus 42 (`slug`, `name`, `difficulty`) vient du même dépôt GPL-3.0 `lucas-ht/42calculator`, lu à distance et jamais copié dans le dépôt. L'hôte est `raw.githubusercontent.com`, en HTTPS vérifié par le magasin de certificats du système, sans identifiant ni jeton.

L'adresse, le commit et le sha256 sont épinglés dans la section `[projects_catalogue]` de `config/rules.toml` (`url`, `commit`, `sha256`) : changer de version du catalogue se fait en changeant ces trois valeurs ensemble.

### Requête type

| Requête | Contenu | Usage |
|---|---|---|
| `GET /lucas-ht/42calculator/<commit>/data/projects_21.json` | aucun en-tête particulier | catalogue `{meta, projects: [{slug, name, difficulty, ...}]}` |

### Limites et repli

- Les limites de la table XP s'appliquent à l'identique : aucune redirection suivie, délai de 10 s par opération du socket, corps de 1 Mio au plus, sha256 des octets bruts égal à l'épingle, cache écrit atomiquement en 0600 puis relu avec les mêmes contrôles après un échec (statut `cache`).
- Après le hash, la forme est validée et refusée en bloc au premier défaut : `projects` est une liste non vide d'objets, `slug` et `name` sont des textes non vides, `difficulty` est un entier non négatif, aucun `slug` n'est en double.
- Sans cache valide, la source est `unavailable` et l'XP de base de chaque projet reste `unmeasurable` (code `equivalent_unknown`) ; l'état s'écrit quand même.

### Code concerné

- `source/system_sync/sources/project_catalogue.py` : `load_catalogue`, `CatalogueResult`.
- `source/system_sync/sources/pinned_file.py` : mécanisme partagé avec la table XP.

## GitHub Pages

### Déploiement

- Seul le dossier `public/` est déployé, tel quel : pages, scripts, styles, polices, bibliothèques et `state.js`, écrit par `publish`.
- Le workflow `.github/workflows/pages.yml` se lance à chaque push sur `main` qui touche `public/` ou le workflow lui-même, ou à la main (`workflow_dispatch`).
- La source de Pages se règle dans le dépôt GitHub sur « GitHub Actions ». Le workflow n'a que les droits `contents: read`, `pages: write` et `id-token: write` ; ses actions sont épinglées par SHA et aucun secret n'est à renseigner.
- Un seul déploiement à la fois (groupe `pages`), sans annulation de celui en cours.

### Contrôle de l'état

| Requête | Résultat attendu |
|---|---|
| `GET https://api.github.com/repos/<propriétaire>/<dépôt>/actions/runs?per_page=1` | `status` `completed`, `conclusion` `success` |
| `GET https://<propriétaire>.github.io/<dépôt>/state.js` | même sha256 que `public/state.js` |

Après un échec, la version précédente reste en ligne. Le cache de GitHub Pages peut garder l'ancienne version jusqu'à 10 minutes. La procédure complète se trouve dans la section « Publication » du `README.md`.

## Worker de la mémoire des visites (Cloudflare)

La page appelle ce Worker pour partager la mémoire de la boîte « Événements » entre navigateurs. Sans clé dans le navigateur, ou sans réponse en 3 s, elle utilise sa mémoire locale.

### Requêtes

| Requête | Contenu | Réponse |
|---|---|---|
| `GET /state` | en-tête `Authorization: Bearer <clé>` | 200 `{state}` (`state` nul si rien n'est écrit) |
| `PUT /state` | même en-tête, JSON `{snapshot, events, unread, visitedAt}` | 204 |
| `OPTIONS /state` | préparation CORS, sans clé | 204 |

Refus : 401 clé absente ou fausse, 403 origine non permise, 400 corps de mauvaise forme, 413 au-delà de 512 Ko ou de 100 événements, 503 KV ou configuration indisponible. Aucune réponse ne contient la clé.

### Configuration

| Nom | Contenu |
|---|---|
| `SYNC_URL` (`public/js/sync-config.js`) | adresse du Worker ; vide, la synchronisation est désactivée |
| `VISITS` | liaison KV du Worker, une seule entrée |
| `ALLOWED_ORIGINS` | origines de la page permises, séparées par des virgules : la page publiée et `http://localhost:8765` pour les essais locaux |
| `SYNC_KEY` | secret du Worker, la clé personnelle ; jamais dans le dépôt, téléversé avec `cf deploy --secrets-file` |

La clé fait 43 caractères aléatoires. Elle vit hors dépôt (`~/.config/progression-system/sync-key`, droits 0600) et se colle une fois par navigateur dans le réglage « Synchronisation » ; elle est gardée dans le `localStorage` du navigateur, sous `progression-system:sync-key`, et jamais affichée. Les pages `index.html` et `network.html` ouvrent `connect-src` à l'adresse du Worker ; les autres pages n'y ont pas accès.

### Limites et repli

- Délai de 3 s par appel ; ni reprise ni attente de la page : une panne laisse la mémoire locale.
- Une écriture n'a lieu qu'après une lecture réussie dans la page, une à la fois et dans l'ordre. Deux navigateurs qui écrivent ensemble : la dernière écriture l'emporte côté Worker, chaque navigateur refusionne à sa prochaine lecture, sans doublon d'événement.
- Pas de limite de débit : la clé aléatoire de 43 caractères rend la devinette impraticable.

### Déploiement

Dans `worker/` : `npm install --ignore-scripts`, puis `cf deploy --secrets-file <fichier JSON ou .env hors dépôt>`. `cf deploy --dry-run` construit sans envoyer. Le KV se crée avec `cf kv namespaces create`.
