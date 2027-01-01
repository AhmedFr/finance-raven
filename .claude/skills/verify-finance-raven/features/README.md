# finance-raven feature map

Vocabulary shared between the user and the agents. Use these feature names and sub-feature IDs in commits, PRs and proofs.

## Baseline

- URL: the preview server from `SKILL.md` (port 4180 in the examples). Routes: `/decouvrir` (landing), `/bienvenue` (onboarding), `/` (accueil, the dashboard), `/echeances`, `/plan`, `/patrimoine`, `/patrimoine/biens`, `/encaissements`, `/depenses`, `/impots`, `/bascule/calendrier`, `/bascule/simulateur`, `/bascule/activites`, `/bascule/dossier`, `/reglages`, `/donnees/comptes`, `/donnees/import`, `/donnees/transactions`, `/caisses`, `/caisses/regle`, `/caisses/<id>` (an envelope), `/budget`, `/budget/categories`, `/budget/dettes`, `/controle`, `/controle/declarations`, `/controle/journal`, `/reglages/notifications`, Réglages cards "Caisses", "Budget" and "Contrôle", Accueil cards "Caisses" and "Budget" (`/donnees` redirects to `/donnees/comptes`). `/bascule` redirects to `/bascule/calendrier`. A not onboarded visitor is redirected to `/decouvrir`.
- Seed data: on `/bienvenue`, click "Essayer avec des données de démo". It loads three invented clients (Acme Inc., Studio Nord, Atelier Lumen), entries for the previous and current year, demo expenses (pro and perso purchases, four subscriptions, one pro price change scheduled for the first day of next month) and a Bascule demo (three activities, two projections, one charge, a meeting date next March).
- Instance mode: same app served by the self-hosted server (URL from `SKILL.md` "Instance mode", for example `http://localhost:8090`). Behind a gate: a fresh instance shows the setup screen (`h1` "Créer ton compte"), then an optional passkey step, then the landing; an instance with an owner shows "Connexion" until you sign in. Seed by importing the backup file made with `pnpm demo-backup .proof/demo-backup.json` (landing "J'ai une sauvegarde", or Réglages "Importer une sauvegarde", then "Remplacer"). Local mode (static preview) has no gate and no instance UI.
- Net worth seed: the statements seed below, with the clock fixed at 2026-12-15 (`page.clock.setFixedTime`) so deadlines, balances and the missing statement alert are stable. The demo data also carries two assets, "Appartement" and "Assurance vie".
- Budget seed: the statements seed, plus `fixtures/budget/revolut-2026-12.csv` imported into the existing "Revolut" account. The demo data already carries budget targets and one debt, which is subtracted from the net worth. Budget screens depend on today: in Playwright call `page.clock.setFixedTime(new Date("2026-12-15T10:00:00"))` before the first navigation.
- Statements seed: import `fixtures/releves/base-backup.json` (backup version 4, invented; Caisses data is backup version 5, budget data version 6, assets backup version 7) from the landing, then import the four files of `fixtures/releves/` with `donnees-import.md`. Local statements live in the IndexedDB database `finance-raven-releves`, not in `localStorage`.
- Doctor: the commands in `SKILL.md` (port owned by your process, HTTP 200 on `/bienvenue`, `dist/` newer than the sources).

## Driving conventions

- Handles first: `role=...[name="..."]`, `data-testid`, route paths. Never coordinates.
- Réglages card "Budget" (right after "Données") has links "Budget du mois", "Catégories et règles", "Dettes"; sub-nav `nav[aria-label="Sections Budget"]` with "Mois", "Catégories", "Dettes".
- Réglages card "Données" (after "Instance") has links "Importer un relevé", "Comptes", "Transactions"; sub-nav `nav[aria-label="Sections Données"]`.
- Navigation (see `navigation.md`): `nav[aria-label="Navigation principale"]` is the dock below 1024 px (links "Accueil", "Pro", "Perso", "Caisses" and button "Plus") and the sidebar from 1024 px (every page, groups with children, counts, collapsible to icons, footer with Réglages, Notifications and Guide). The mobile sheet ends with an "Application" group (Réglages, Notifications, Guide). Every other page on mobile: `role=button[name="Plus"]`, then `role=dialog[name="Toutes les pages"] >> role=link[name="Réglages"]` (also "Encaissements", "Dépenses", "Impôts", "Bascule", "Patrimoine", "Biens", "Échéances", "Caisses"...). Playwright: `goToPage(page, name)` from `e2e/support/nav.ts` (copy in `e2e-instance/helpers/nav.ts`) does both. Prefer `goto` for deep pages in proofs.
- Dashboard guide cards: right after onboarding or the demo the dashboard shows the tour offer (`data-testid="tour-offer"`, buttons "Faire le tour" and "Plus tard") and the checklist (`start-checklist`) under the header, and every main page shows a one line `page-intro`. Scope "Plus tard" (also the InstallHint button) and "Masquer" (also "Masquer l'explication") to their card; see `guide.md`.
- Euro amounts: read a `data-testid` and parse (`parseEuros` in `e2e/support/money.ts`), never compare raw strings (narrow no-break spaces, comma decimals).
- Playwright projects: `mobile` (iPhone 13 on chromium, 390 px), `mobile-webkit` (only `layout.spec.ts`), `desktop` (Desktop Chrome 1280x800, only `navigation.desktop.spec.ts`, `sidebar.captures.spec.ts`, `onboarding.desktop.spec.ts` and `onboarding.captures.spec.ts`).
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
| guide | [guide.md](guide.md) | Checklist "Bien démarrer", guided tour, Guide menu, page intros, Réglages card Guide; proof `proofs/onboarding.json` |
| navigation | [navigation.md](navigation.md) | Sidebar on desktop (groups, children, counts, icon mode, footer), dock of four tabs and the "Plus" sheet on mobile; proof `proofs/sidebar.json` |
| accueil | [accueil.md](accueil.md) | Dashboard: keep aside, net worth, available money, deadlines, "À vérifier", KPIs, chart |
| echeances | [echeances.md](echeances.md) | Next deadlines tile and the `/echeances` page |
| plan-annee | [plan-annee.md](plan-annee.md) | Page `/plan`: one year month by month, receipts, fiscal reserve, living costs, what remains, caisses, goals, exchange rate cases |
| patrimoine | [patrimoine.md](patrimoine.md) | Net worth, monthly curve, assets (biens) CRUD |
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
| controle | [controle.md](controle.md) | Checklist of control points, livre des recettes CSV, URSSAF declarations with proof, change journal, control zip |
| notifications | [notifications.md](notifications.md) | Page `/reglages/notifications`: Web Push and e-mail alerts (instance only), test notification |
| reglages-sauvegarde | [reglages-sauvegarde.md](reglages-sauvegarde.md) | Settings, JSON backup export and import |
| bascule-calendrier | [bascule-calendrier.md](bascule-calendrier.md) | Exit calendar, projection of receipts, key dates |
| bascule-simulateur | [bascule-simulateur.md](bascule-simulateur.md) | Compare micro, EI au réel, EURL IS, SASU IS |
| bascule-activites | [bascule-activites.md](bascule-activites.md) | Registry of activities and their declaration status |
| bascule-dossier | [bascule-dossier.md](bascule-dossier.md) | Printable accountant dossier and CSV zip |

## Keep it true

A change that adds, renames, moves or removes a user-visible feature updates its file here in the same commit.
