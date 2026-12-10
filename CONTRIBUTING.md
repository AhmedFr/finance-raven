# Contribuer à finance-raven

Merci de vouloir aider ! Les corrections de taux, les signalements de bugs et les petites améliorations sont les bienvenus.

## Signaler un problème

Ouvre une issue en précisant :

- ce que tu as fait, ce que tu attendais et ce qui s'est passé ;
- ton appareil et ton navigateur (et si l'app est installée sur l'écran d'accueil) ;
- pour un calcul faux : ton activité, l'année, les montants concernés et la source officielle qui donne le bon résultat.

**N'inclus jamais tes vraies données** (sauvegarde JSON, noms de clients, montants réels) : invente un exemple qui reproduit le problème.

## Mettre à jour les taux

Les taux, plafonds et barèmes sont dans `src/domain/rules/rules.constants.ts`, une entrée par année.

1. Ajoute ou corrige l'année concernée et cite la source officielle (urssaf.fr, impots.gouv.fr, service-public.fr) dans la description de la pull request.
2. Mets à jour les tests de `src/domain/` qui en dépendent.

### Règles de Bascule

Les constantes de Bascule vivent dans `src/domain/statuses/statuses.constants.ts` (simulateur) et `src/domain/exit/exit.constants.ts` (calendrier de sortie). Chaque règle est une donnée (`RuleConstant`), pas un commentaire : elle porte son `id`, son libellé, sa valeur, l'URL officielle (`sourceUrl`), la date de vérification (`verifiedOn`) et, pour le simulateur, l'indicateur `verified`. Une règle non vérifiée apparaît dans l'interface comme hypothèse à vérifier. Quand tu corriges une valeur, mets à jour sa source et sa date dans la même entrée, puis les tests de `src/domain/statuses/` ou `src/domain/exit/`.

## Relevés bancaires

Les lecteurs de relevés vivent dans `src/domain/statements/readers/` (un fichier par banque, le décodage et le CSV dans `src/domain/statements/text/`). Chaque lecteur déclare sa source publique, la date de vérification et `verified: false` dans `src/domain/statements/readers/readers.constants.ts` : l'app affiche « Format à confirmer » tant que personne n'a comparé le lecteur à un vrai fichier. Quand tu vérifies un format, passe `verified` à `true` avec la source dans la même entrée, sans publier le fichier.

Les fixtures de `fixtures/releves/` sont **inventées** : mêmes colonnes que les vrais formats, mais aucun fichier réel, aucun nom de personne, aucun IBAN, aucun solde réel. N'ajoute jamais un relevé réel, même anonymisé à la main : fabrique un fichier équivalent. `fixtures/releves/base-backup.json` est la sauvegarde version 4 de départ des tests de bout en bout. `fixtures/budget/` suit la même règle (relevé Revolut de décembre 2026 inventé). Les tests du budget fixent l'horloge avec `page.clock.setFixedTime` avant la première navigation, et `E2E_PORT`, `LOCAL_PORT` et `LOCAL_URL` changent les ports de Playwright.

## Installer le projet

Il faut Node 22+ et pnpm (la version est fixée dans `package.json` via `packageManager`).

```bash
pnpm install
pnpm dev
```

Le dépôt est un workspace pnpm : l'app web est à la racine, le serveur du mode instance est dans `server/` (paquet `finance-raven-server`).

### Serveur (mode instance)

```bash
docker run --rm -d --name raven-dev-db -p 127.0.0.1:5433:5432 -e POSTGRES_PASSWORD=dev postgres:17-alpine
export DATABASE_URL=postgres://postgres:dev@127.0.0.1:5433/postgres
pnpm --filter finance-raven-server dev
```

Il faut une base Postgres 17 accessible via `DATABASE_URL` (ici un conteneur jetable sur le port 5433 ; arrête-le avec `docker stop raven-dev-db`). Pour tout lancer en conteneurs, voir [docs/instance.md](docs/instance.md).

`pnpm test` lance les tests de l'app web seulement. `pnpm test:server` lance ceux du serveur : ils démarrent un vrai Postgres avec testcontainers : **Docker doit tourner**. Pour utiliser ta propre base à la place, définis `TEST_DATABASE_URL` (une base vide dédiée aux tests).

## Avant d'ouvrir une pull request

La CI lance exactement ces commandes, elles doivent toutes passer :

```bash
pnpm lint
pnpm typecheck
pnpm test         # app web
pnpm test:server  # nécessite Docker ou TEST_DATABASE_URL
pnpm build
pnpm e2e        # nécessite `pnpm exec playwright install chromium webkit`
```

La CI lance en plus un job `instance` : clés VAPID générées par `pnpm vapid:keys`, docker compose avec `TEST_HOOKS=true`, `pnpm e2e:instance` et `sh server/ops/roundtrip.sh`. Pour le reproduire en local, voir [docs/instance.md](docs/instance.md).

Si tu modifies l'interface, régénère les captures du README avec `pnpm screenshots` et ajoute-les à la PR.

## Conventions

- **pnpm** uniquement (pas de `npm` ni de `yarn`).
- **Un fichier, une responsabilité.** Sépare la logique (utils, hooks) de la mise en page ; évite les fichiers très longs.
- **Un dossier par composant**, sur ce modèle :

  ```
  src/components/Pill/
    index.ts            # export public
    Pill.tsx            # le composant
    Pill.types.ts       # ses types
    Pill.constants.ts   # constantes, si utile
    Pill.module.css     # styles
    Pill.test.tsx       # tests
    Pill.stories.tsx    # story Storybook
  ```

- **Calculs dans `src/domain/`** : TypeScript pur, sans React, entièrement testé.
- **Styles** : CSS Modules et les tokens de `src/styles/tokens.css`. Pas de couleurs en dur. Pense au mode sombre.
- **Mobile d'abord** : vérifie à 360 px de large ; les zones tactiles font au moins 44 px.
- **Textes de l'interface en français**, en tutoyant l'utilisateur.
- **Pas de commentaires dans le code** : une règle, une source ou une contrainte se dit dans une donnée, un nom ou un test (voir les règles de Bascule ci-dessus).
- **Pas de serveur tiers** : en mode local (l'app publique), il n'y a aucun serveur, les données restent dans le `localStorage`, sans traceur ni appel réseau vers un tiers. En mode instance, seul le serveur du propriétaire est contacté, jamais un service tiers.
- **Commits** au format [Conventional Commits](https://www.conventionalcommits.org/fr/) : `feat(entries): …`, `fix(domain): …`.

## Licence

En contribuant, tu acceptes que ton code soit publié sous la [licence MIT](LICENSE) du projet.
