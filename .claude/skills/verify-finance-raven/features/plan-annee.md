# plan-annee

One calendar year, month by month: what comes in, what to keep for taxes, living costs, what remains and where it goes in the caisses. Nothing is saved from this page. Also called "le plan", "le plan de l'année", `/plan`.

## Sub-features

- `plan-year`: header select (global select look, label above) "Année" (creation year to current year + 3, plus years with entries), current year by default, not remembered.
- `plan-summary`: `data-testid="plan-summary"` (region "Résumé <année>"): "Ce qui reste" (`plan-remaining`), "Encaissements attendus" (`plan-receipts`, detail received, planned, projected), "Réserve fiscale à mettre de côté" (`plan-reserve`), "Vie courante" (`plan-living`). A line says business expenses ("dépenses pro") are not deducted.
- `plan-notices`: caisses not set up (link "Créer mes caisses"), empty rule (link "Remplir ma règle"), or `plan-reserve-warning` "Pour 2027, il faudrait garder 39 % : ta règle garde 25 %." (link "Ajuster ma règle" to `/caisses/regle?annee=<year>`, current and future years only).
- `plan-exit`: `data-testid="micro-exit-notice"` (also on `/caisses/regle`) for a year from the mandatory micro exit on (same rule as the exit calendar, projections included): "À partir du 1er janvier <année> tu ne seras plus en micro…", link "Comparer les statuts" to `/bascule/simulateur`. The reserve warning is hidden then.
- `plan-months`: from 1024 px a table "Mois par mois en <année>" inside the region "Détail mois par mois" (two header levels: "Ton mois" with Encaissements, Réserve à prévoir, Vie courante, Reste, and "Dans tes caisses" with one column per caisse (amount added and "solde") and "Non réparti" when not zero and the rule is not empty; total row; without caisses a single header level). Below 1024 px one `details` per month, the current one open. Both carry `data-testid="plan-month-<1..12>"` and the tag "Réel", "En cours" or "Estimé"; living costs say "réel" or "budget".
- `plan-goals`: list "Objectifs", rows `data-testid="plan-goal"`: "Atteint en <mois année>", "Déjà atteint, depuis <mois année>", "Déjà atteint avant <année>" or "Pas cette année".
- `plan-fx`: `data-testid="plan-fx"`, only with foreign money still to come and for the current year or later: the rate note (`fx-note`) and the rows "Tes devises valent 5 % de moins", "Au taux actuel", "Tes devises valent 5 % de plus". Received amounts do not move.
- `plan-empty`: `data-testid="plan-empty"` when the year has no receipt: links "Ajouter un encaissement" and "Projeter mes revenus".

## How to get to it (user POV)

- Sidebar, group "Vue d'ensemble", "Plan de l'année". On mobile: "Plus", then "Plan de l'année".

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded, clock fixed (`page.clock.setFixedTime`), because the months, their state and the years depend on today.

- Playwright: `goToPage(page, "Plan de l'année")`, then `getByRole("combobox", { name: "Année" }).selectOption("2027")`.
- Specs: `e2e/plan.spec.ts` (360 px and 1280 px: reach the page, twelve months, next year, no page overflow), `e2e/plan.captures.spec.ts` with `PLAN_SHOTS_DIR` (360x800 and 1280x900, light and dark: plan empty, without caisses, with caisses, next year, simulator, exit calendar, rule, caisses).

## Gotchas

- Only one of the table and the month blocks is in the DOM.
- Closed month blocks keep their text in the DOM but not visible: open the `summary` before asserting visibility.
- Caisse balances of the current and coming months include receipts not arrived yet, so they can differ from `/caisses`; future tax payments and spending from the caisses are not deducted.
