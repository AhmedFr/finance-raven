# finance-raven feature map

Vocabulary shared between the user and the agents. Use these feature names and sub-feature IDs in commits, PRs and proofs.

## Baseline

- URL: the preview server from `SKILL.md` (port 4180 in the examples). Routes: `/decouvrir` (landing), `/bienvenue` (onboarding), `/` (accueil), `/encaissements`, `/depenses`, `/impots`, `/bascule/calendrier`, `/bascule/simulateur`, `/bascule/activites`, `/bascule/dossier`, `/reglages`, `/donnees/comptes`, `/donnees/import`, `/donnees/transactions`, `/caisses`, `/caisses/regle`, `/caisses/<id>` (an envelope), `/budget`, `/budget/categories`, `/budget/dettes` (no dock tab), Réglages cards "Caisses" and "Budget", Accueil cards "Caisses" and "Budget" (`/donnees` redirects to `/donnees/comptes`). `/bascule` redirects to `/bascule/calendrier`. A not onboarded visitor is redirected to `/decouvrir`.
- Seed data: on `/bienvenue`, click "Essayer avec des données de démo". It loads three invented clients (Acme Inc., Studio Nord, Atelier Lumen), entries for the previous and current year, demo expenses (pro and perso purchases, four subscriptions, one pro price change scheduled for the first day of next month) and a Bascule demo (three activities, two projections, one charge, a meeting date next March).
- Instance mode: same app served by the self-hosted server (URL from `SKILL.md` "Instance mode", for example `http://localhost:8090`). Behind a gate: a fresh instance shows the setup screen (`h1` "Créer ton compte"), then an optional passkey step, then the landing; an instance with an owner shows "Connexion" until you sign in. Seed by importing the backup file made with `pnpm demo-backup .proof/demo-backup.json` (landing "J'ai une sauvegarde", or Réglages "Importer une sauvegarde", then "Remplacer"). Local mode (static preview) has no gate and no instance UI.
- Budget seed: the statements seed, plus `fixtures/budget/revolut-2026-12.csv` imported into the existing "Revolut" account. The demo data already carries budget targets and one debt. Budget screens depend on today: in Playwright call `page.clock.setFixedTime(new Date("2026-12-15T10:00:00"))` before the first navigation.
- Statements seed: import `fixtures/releves/base-backup.json` (backup version 4, invented; Caisses data is backup version 5, budget data version 6) from the landing, then import the four files of `fixtures/releves/` with `donnees-import.md`. Local statements live in the IndexedDB database `finance-raven-releves`, not in `localStorage`.
- Doctor: the commands in `SKILL.md` (port owned by your process, HTTP 200 on `/bienvenue`, `dist/` newer than the sources).

## Driving conventions

- Handles first: `role=...[name="..."]`, `data-testid`, route paths. Never coordinates.
- Réglages card "Budget" (right after "Données") has links "Budget du mois", "Catégories et règles", "Dettes"; sub-nav `nav[aria-label="Sections Budget"]` with "Mois", "Catégories", "Dettes".
- Réglages card "Données" (after "Instance") has links "Importer un relevé", "Comptes", "Transactions"; sub-nav `nav[aria-label="Sections Données"]`.
- Dock: `role=link[name="Accueil"]`, "Encaissements" (visible text "Entrées", accessible name "Encaissements"), "Dépenses", "Impôts", "Bascule", "Réglages" in `nav[aria-label="Navigation principale"]`.
- Bascule sub-nav: `nav[aria-label="Sections Bascule"]` with links "Calendrier", "Simulateur", "Activités", "Dossier".
- Drawers are `role=dialog`; the date field is an `input[type=date]` filled with `YYYY-MM-DD`.
- Wait with `expectVisible` or `waitFor`, not fixed delays. The simulator engine loads lazily: wait for `[data-testid="status-result-micro"]`.

## Proof rules

- Run scenarios with `--strict`; a console error is a failure.
- Dark mode and seeded v1 state need Playwright (`emulateMedia`, `localStorage`), not the proof CLI.
- Print rendering is not captured by the harness: say it was not verified unless you checked it by hand.

## Features

| Feature | File | One line |
| --- | --- | --- |
| landing | [landing.md](landing.md) | Public page with the figure and "Commencer" |
| onboarding | [onboarding.md](onboarding.md) | Three steps to create the profile, or load demo data |
| accueil | [accueil.md](accueil.md) | What to keep aside, KPIs, chart, "À vérifier" checks |
| encaissements | [encaissements.md](encaissements.md) | Entries by month, add and edit, net cumulé |
| depenses | [depenses.md](depenses.md) | Purchases, subscriptions with dated prices, pro and perso |
| impots | [impots.md](impots.md) | URSSAF periods, income tax comparison, thresholds |
| instance | [instance.md](instance.md) | Self-hosted mode: setup, login, passkey, sync, offline, import, session |
| donnees-comptes | [donnees-comptes.md](donnees-comptes.md) | Bank accounts, balances, last statement date |
| donnees-import | [donnees-import.md](donnees-import.md) | Bank statement import, format detection, mapping, preview |
| donnees-transactions | [donnees-transactions.md](donnees-transactions.md) | Transactions, internal transfers, reconciliation suggestions |
| caisses | [caisses.md](caisses.md) | Envelopes, split rule, proposal sheet after a receipt or a tax payment, unallocated money |
| budget-mois | [budget-mois.md](budget-mois.md) | Monthly personal budget, uncategorised queue, Dépenses links |
| budget-categories | [budget-categories.md](budget-categories.md) | Categories, targets, categorisation rules |
| budget-dettes | [budget-dettes.md](budget-dettes.md) | Debts, repayments, projected end |
| reglages-sauvegarde | [reglages-sauvegarde.md](reglages-sauvegarde.md) | Settings, JSON backup export and import |
| bascule-calendrier | [bascule-calendrier.md](bascule-calendrier.md) | Exit calendar, projection of receipts, key dates |
| bascule-simulateur | [bascule-simulateur.md](bascule-simulateur.md) | Compare micro, EI au réel, EURL IS, SASU IS |
| bascule-activites | [bascule-activites.md](bascule-activites.md) | Registry of activities and their declaration status |
| bascule-dossier | [bascule-dossier.md](bascule-dossier.md) | Printable accountant dossier and CSV zip |

## Keep it true

A change that adds, renames, moves or removes a user-visible feature updates its file here in the same commit.
