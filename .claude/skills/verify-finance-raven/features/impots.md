# impots

The taxes screen at `/impots`: URSSAF periods with "payé" checkboxes, the income tax comparison (barème versus versement libératoire) with the cheapest option highlighted, CFE, and the "Seuils" card with the micro cap (prorated in the creation year) and the VAT franchise thresholds.

## Sub-features

- `taxes-urssaf`: "Déclarations URSSAF" periods, due dates and paid flags.
- `taxes-ir`: "Impôt sur le revenu <année>" comparison and paid flags.
- `taxes-thresholds`: "Seuils" with cap and VAT gauges.
- `taxes-year`: year switch.

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Impôts". Desktop: sidebar link "Impôts". Or `/impots`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `taxes-urssaf`: `{ "goto": "/impots" }`, `{ "expectVisible": "text=Déclarations URSSAF" }`, `{ "shot": "impots" }`.
- `taxes-thresholds`: `{ "expectVisible": "text=Seuils" }`.

## Gotchas

- Rates come from `src/domain/rules/rules.constants.ts` and depend on the year; compare numbers with the rules table, not with memory.
- The exit calendar of Bascule is a separate view of the same cap, with projections added.
