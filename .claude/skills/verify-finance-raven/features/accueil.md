# accueil

The home screen at `/`, the dashboard ("Tableau de bord" eyebrow, h1 "finance-raven"): how much to keep aside for URSSAF, income tax and CFE, then tiles for net worth, real available money, budget, Caisses, next deadlines, the "À vérifier" list, KPIs and the monthly chart. Also called "le dashboard", "le tableau de bord".

## Sub-features

- `accueil-keep`: hero "À garder sur ton compte" (`data-testid="keep-total"`).
- `accueil-networth`: tile `data-testid="dashboard-networth"`, title "Patrimoine net", total `networth-total`, rows `networth-accounts` "Soldes des comptes", `networth-assets` "Biens", `networth-debts` "Dettes", `networth-taxes` "Impôts dus", link "Voir le patrimoine" (to `/patrimoine`). The total equals accounts + assets - debts - taxes due.
- `accueil-available`: tile `data-testid="dashboard-available"`, title "Disponible réel", `available-total`, rows "Soldes", "Réserve fiscale", "Caisses affectées", link "Voir les caisses".
- `accueil-budget`: card "Budget" in the dashboard grid (after the real available tile): the month spent against the target, "<n> transactions à classer", link "Voir le budget" (`/budget`, see `budget-mois.md`).
- `accueil-caisses`: card "Caisses" (link "Créer mes caisses" or "Voir les caisses").
- `accueil-deadlines`: tile `data-testid="dashboard-deadlines"`, see `echeances.md`.
- `accueil-checks`: "À vérifier" card, each check has a link to the page that fixes it. Includes "Relevé de <mois> manquant" or "<n> relevés de <mois> manquants" when an account has no statement for last month (link to `/donnees/import`), and "Une activité à déclarer".
- `accueil-kpis`: KPI row for the selected year.
- `accueil-cashflow`: full-width Card "Flux de trésorerie · <year>" (`data-testid="cashflow-sankey"`) with an interactive 3-column SVG Sankey diagram (revenues -> taxes/pro/living/savings -> detailed breakdown), hover/click status bar `data-testid="sankey-status"`, summary list "Synthèse des flux", and mode toggle `data-testid="sankey-mode-switch"` ("Fiscal <year>" / "Relevés <year>") when bank statements exist for that year.
- `accueil-chart`: monthly chart.
- `accueil-year`: year switch in the header.
- `accueil-guide`: under the header, the tour offer (`tour-offer`, shown while the tour is unseen) then the checklist "Bien démarrer" (`start-checklist`, unless hidden), see `guide.md`; also a `page-intro` line under the title.
- `accueil-install`: "Installer finance-raven" hint with "Plus tard".

Layout: one column on mobile; two columns from 1024 px, the hero across the full width.

## How to get to it (user POV)

- Dock tab "Accueil" (mobile), sidebar link "Accueil" (desktop), or `/`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded for the keep-aside figures; the statements seed of `donnees-import.md` for non-zero accounts.

- `accueil-keep`: `{ "goto": "/" }`, `{ "expectVisible": "[data-testid=\"keep-total\"]" }`, `{ "shot": "accueil" }`.
- `accueil-networth`, `accueil-available`, `accueil-deadlines`: `expectVisible` on their `data-testid`, then `aria` and `shot` (see `proofs/patrimoine.json`).
- `accueil-checks`: `{ "expectVisible": "text=À vérifier" }` and read the ARIA snapshot for the list.
- Playwright: `e2e/patrimoine.spec.ts` reads the five `networth-*` testids with `parseEuros` and asserts total = accounts + assets - debts - taxes to the cent, with the clock fixed at 2026-12-15; moving the clock to 2027-01-15 makes the check "relevés de décembre 2026 manquants" appear. `e2e/patrimoine.captures.spec.ts` captures `/` at 360 and 1280 px, light and dark.

## Gotchas

- Two buttons "Plus tard" can coexist (InstallHint and the tour offer): scope to `tour-offer` or exclude it. The checklist links read "Ouvrir Dépenses", "Ouvrir Caisses", "Ouvrir Réglages": use exact names for links to those pages.
- Demo data creates no Bascule check on purpose: every demo activity that has a source is declared. Add an activity with status "À déclarer" and a source to see the new check.
- With all four statements imported (November 2026) and the date at 2026-12-15 there is no missing statement alert; it needs a later date (clock) or an account whose statements stop earlier.
- Projections never change the numbers here.
- The net worth tile waits for statements and exchange rates: wait for `networth-total` before reading.
