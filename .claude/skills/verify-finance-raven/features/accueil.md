# accueil

The home screen at `/`: how much to keep aside on the bank account for URSSAF, income tax and CFE, KPI tiles, a monthly chart and the "À vérifier" list of reminders (ACRE, VFL option, cap, VAT, currencies, backup and, with Bascule, activities to declare). Also called "le dashboard".

## Sub-features

- `accueil-keep`: the "À garder sur ton compte" total (`data-testid="keep-total"`).
- `accueil-kpis`: KPI row for the selected year.
- `accueil-chart`: monthly chart.
- `accueil-checks`: "À vérifier" card; shows "Une activité à déclarer" when an activity with linked sources is not declared.
- `accueil-year`: year switch in the header.
- `accueil-install`: "Installer finance-raven" hint with "Plus tard".

- `accueil-budget`: card "Budget" (after the KPI row): the month spent against the target, "<n> transactions à classer", link "Voir le budget" (`/budget`, see `budget-mois.md`).

## How to get to it (user POV)

- Dock link "Accueil", or `/`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `accueil-keep`: `{ "goto": "/" }`, `{ "expectVisible": "[data-testid=\"keep-total\"]" }`, `{ "shot": "accueil" }`.
- `accueil-checks`: `{ "expectVisible": "text=À vérifier" }` and read the ARIA snapshot for the list.

## Gotchas

- Demo data creates no Bascule check on purpose: every demo activity that has a source is declared. Add an activity with status "À déclarer" and a source to see the new check.
- Projections never change the numbers here.
