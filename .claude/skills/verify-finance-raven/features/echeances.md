# echeances

The deadlines page `/echeances` and the dashboard tile "Prochaines échéances". Also called "les échéances", "les dates à venir".

## Sub-features

- `deadlines-tile`: on Accueil, `data-testid="dashboard-deadlines"`, title "Prochaines échéances", up to four items `data-testid="deadline-item"` within 60 days (date, title, amount, badge "En retard" when overdue), empty state "Aucune échéance dans les 60 prochains jours.", link "Toutes les échéances".
- `deadlines-page`: `/echeances`, h1 "Échéances", eyebrow "Vue d'ensemble", every deadline within 365 days grouped by month, the overdue group ("En retard") first, items `data-testid="deadline-item"` linking to their page (URSSAF, income tax and CFE to `/impots`, Bascule dates to `/bascule/calendrier`, subscriptions to `/depenses`). Empty state "Aucune échéance prévue.".

Sources: unpaid URSSAF periods (titled `URSSAF <période>`, overdue ones included), income tax per year (not under versement libératoire, "Impôt sur le revenu <année>", due from September of the next year), CFE, Bascule key dates, subscription price changes and cancellations.

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Échéances". Desktop: sidebar section "Vue d'ensemble". Accueil link "Toutes les échéances". Or `/echeances`.

## Driving it with proof CLI and Playwright

Preconditions: base backup of `donnees-import.md` (October and November 2026 URSSAF periods unpaid) and a fixed date; the real date changes which items show.

- Playwright: `e2e/patrimoine.spec.ts` checks the tile and at least one item on `/echeances` with the clock at 2026-12-15. `e2e/navigation.*.spec.ts` open the page.
- Proof: last steps of `proofs/patrimoine.json`.

## Gotchas

- Marking a period paid in Impôts removes it from the list; the Caisses spec does that, so do not reuse its state.
- Dates depend on today: fix the clock in Playwright, and in a proof assert the structure (`deadline-item` visible), not the dates.
