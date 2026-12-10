# Mode instance (auto-hébergé)

L'app publique reste une PWA locale : pas de serveur, pas de compte, tes données restent dans ton navigateur. Le **mode instance** est une option pour toi seul : tu fais tourner ton propre serveur, qui sert la même app et garde ton état dans ta base Postgres. Tu retrouves tes chiffres sur tous tes appareils, avec une sauvegarde chiffrée de la base.

Ce que ça apporte :

- une seule app, deux modes : l'app interroge `GET /api/instance` au démarrage et bascule toute seule en mode instance si elle est servie par ton serveur, sinon elle reste en mode local ;
- un seul propriétaire : mot de passe, et passkey en option ;
- l'état de l'app stocké côté serveur avec un numéro de révision (un second appareil qui enregistre en premier te montre un avis de conflit) ;
- aucune donnée n'est envoyée à un tiers : seul ton propre serveur est contacté.

## Démarrer en local

Il faut Docker avec Compose.

```bash
cp .env.example .env    # optionnel : sans .env, les valeurs par défaut suffisent
docker compose up -d --build
```

Ouvre http://localhost:8080. Trois services démarrent : `app` (l'app et l'API), `postgres` (volume nommé `pgdata`, non publié) et `mailpit` (boîte mail de test sur http://localhost:8025, utile plus tard). L'app lance les migrations de la base à chaque démarrage.

Pour changer le port : `APP_PORT=9000 docker compose up -d --build`, puis ouvre http://localhost:9000. `PUBLIC_URL` suit `APP_PORT` par défaut : ne la renseigne que si tu sers l'app sur un domaine ou en https.

Pour tout arrêter : `docker compose down` (garde les données) ou `docker compose down -v`. Attention : `-v` supprime aussi les volumes `pgdata` (la base) et `backups` (les sauvegardes). Tant que les sauvegardes ne sont pas envoyées hors de la machine, le volume `backups` est sur le même hôte que la base : copie-les ailleurs avant de supprimer quoi que ce soit.

## Variables d'environnement

Elles se placent dans `.env` (voir `.env.example`) ou dans l'environnement du shell.

| Variable | Défaut | Rôle |
|---|---|---|
| `APP_PORT` | `8080` | port publié sur `127.0.0.1` |
| `PUBLIC_URL` | vide (devient `http://localhost:<APP_PORT>`) | à renseigner seulement pour un domaine ou le https. Elle fixe l'origine autorisée, le domaine des passkeys et le cookie sécurisé |
| `POSTGRES_PASSWORD` | `raven` | mot de passe de la base. Change-le dès que l'instance est accessible depuis Internet. Génère-le avec `openssl rand -hex 24` : il ne contient que des caractères valides dans l'URL de connexion |
| `SETUP_TOKEN` | vide | s'il est défini, la configuration initiale le demande (à utiliser sur un serveur public) |
| `TRUST_PROXY` | `false` | `true` derrière un reverse proxy, pour lire la vraie IP du client (limite de tentatives) |
| `COOKIE_SECURE` | vide | vide : cookie sécurisé si `PUBLIC_URL` est en https. `true` ou `false` pour forcer |
| `SESSION_TTL_DAYS` | `30` | durée de la session |
| `RP_NAME` | `finance-raven` | nom affiché lors de l'enregistrement d'une passkey |
| `BACKUP_AGE_RECIPIENT` | vide | clé publique `age` qui chiffre les sauvegardes (obligatoire pour sauvegarder) |
| `MAILPIT_PORT` | `8025` | port de l'interface mailpit |

## Premier lancement

1. Ouvre l'adresse de ton instance. L'app détecte qu'aucun compte n'existe et affiche l'écran de configuration.
2. Saisis ton e-mail et un mot de passe d'au moins 12 caractères. Si tu as défini `SETUP_TOKEN`, saisis-le aussi.
3. L'app te propose d'ajouter une passkey. Tu peux le faire plus tard dans Réglages.
4. Tu arrives dans l'app. Ensuite, la connexion se fait par mot de passe ou par passkey.

Il n'y a qu'un seul compte : une fois la configuration faite, personne d'autre ne peut en créer un.

## Importer ta sauvegarde JSON

Ton état local ne passe pas tout seul sur l'instance. Dans l'app locale, ouvre Réglages, Sauvegarde, puis « Exporter (JSON) ». Sur l'instance :

- à la première ouverture, choisis « J'ai une sauvegarde » sur la page d'accueil ;
- sinon, ouvre Réglages, « Importer une sauvegarde », puis « Remplacer ».

Les sauvegardes des versions 1, 2 et 3 sont acceptées. L'import remplace l'état de l'instance, et tes chiffres sont les mêmes que dans l'app locale.

## Sauvegarder la base

Les sauvegardes sont des dumps Postgres chiffrés avec [age](https://age-encryption.org). Le serveur ne connaît que la clé publique : la clé privée reste chez toi.

Une seule fois, sur ta machine (`brew install age`, ou `apt install age`) :

```bash
age-keygen -o raven-backup.key
```

La commande affiche `Public key: age1...`. Copie cette clé publique dans `BACKUP_AGE_RECIPIENT` de ton `.env`, puis relance `docker compose up -d`. Garde `raven-backup.key` hors du serveur (gestionnaire de mots de passe, clé USB) : sans elle, tu ne pourras pas restaurer.

Pour sauvegarder :

```bash
docker compose exec app /app/ops/backup.sh
```

Pour programmer la sauvegarde avec le cron de ta machine, ajoute `-T` (pas de terminal) : `docker compose exec -T app /app/ops/backup.sh`.

Le fichier `finance-raven-<date UTC>.dump.age` est écrit dans le volume `backups`, sur le même hôte que la base. Pour le récupérer sur ta machine :

```bash
docker compose cp app:/backups/. ./sauvegardes/
```

## Restaurer

La clé privée ne doit jamais être copiée sur le serveur. Déchiffre le dump sur ta machine et envoie le dump en clair dans le conteneur par l'entrée standard :

```bash
age -d -i raven-backup.key finance-raven-XXXX.dump.age | docker compose exec -T app sh -c 'pg_restore --clean --if-exists --no-owner --dbname "$DATABASE_URL"'
```

Le fichier `.dump.age` est celui récupéré avec `docker compose cp`. Le dump en clair ne passe que par le tuyau, jamais sur le disque du serveur. Le même chemin existe sous forme de script : `... | docker compose exec -T app /app/ops/restore.sh -` (le `-` lit un dump déjà déchiffré sur l'entrée standard).

Le mode avec fichier d'identité, `restore.sh <fichier.dump.age> <identité>`, déchiffre dans le conteneur : il sert au script `roundtrip.sh` avec une clé jetable, pas à une restauration réelle. Pour une vraie restauration, utilise toujours le déchiffrement sur ta machine.

La restauration remplace le contenu de la base (`pg_restore --clean`). Sur une machine neuve, lance d'abord `docker compose up -d --build`, puis restaure : tu retrouves ton compte et ton état.

Pour vérifier que tes dumps se restaurent bien, `sh server/ops/roundtrip.sh <nom du projet compose>` (le nom est celui du dossier, ou la valeur de `-p`) génère une clé jetable, sauvegarde, restaure dans une base `raven_restore` et compare l'état. Il échoue si l'instance est vide : importe d'abord des données. La CI le lance à chaque modification.

## Mettre à jour

```bash
git pull && docker compose up -d --build
```

Les migrations passent au démarrage. Fais une sauvegarde avant.

## Déployer avec Dokploy

L'image est la même, seule la configuration change.

1. Dans Dokploy, crée un projet puis un service de type Compose, avec ce dépôt Git comme source et `docker-compose.yml` comme fichier.
2. Dans l'onglet Environment, renseigne `PUBLIC_URL` (par exemple `https://finance.exemple.test`), `POSTGRES_PASSWORD`, `SETUP_TOKEN`, `TRUST_PROXY=true`, `COOKIE_SECURE=true` et `BACKUP_AGE_RECIPIENT`.
3. Dans l'onglet Domains, ajoute ton domaine, associe-le au service `app` sur le port 8080 et active le https (Let's Encrypt).
4. Déploie, puis ouvre ton domaine et fais la configuration initiale avec le `SETUP_TOKEN`.

Le port publié sur `127.0.0.1` n'est pas exposé à Internet : c'est le proxy de Dokploy qui sert le domaine. Le https est nécessaire pour les passkeys sur un autre domaine que `localhost`.

## Limites de cette version

- les sauvegardes ne sont pas envoyées hors de la machine : copie-les toi-même (`docker compose cp`) vers un autre endroit ;
- pas de planification : lance `backup.sh` à la main, ou programme-le avec le cron de ta machine (`docker compose exec -T app /app/ops/backup.sh`) ;
- un seul propriétaire, pas de partage ni de multi-utilisateur ;
- la limite de tentatives de connexion est en mémoire, pour un seul serveur ;
- mailpit tourne mais l'app n'envoie pas encore d'e-mails.
