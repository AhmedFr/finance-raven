# budget-mois

The monthly personal budget at `/budget` (`/budget?mois=YYYY-MM`): what you spent per category against your targets, the queue of transactions to classify, and the proposals that link a bank transaction to a Dépenses item. Also called "le budget", "le budget du mois", "les transactions à classer".

## Sub-features

- `budget-nav`: sub-nav `nav[aria-label="Sections Budget"]` with links "Mois" (`/budget`), "Catégories" (`/budget/categories`), "Dettes" (`/budget/dettes`). Not a dock tab: entry points are the Accueil card "Budget" (link "Voir le budget"), the Réglages card "Budget" (links "Budget du mois", "Catégories et règles", "Dettes") and the link "Voir le budget" on `/donnees/transactions`.
- `budget-month`: header eyebrow "Budget", title "Budget du mois"; buttons "Mois précédent" and "Mois suivant", label `data-testid="budget-month-label"` ("décembre 2026"). The month comes from `?mois=`, default the current month.
- `budget-summary`: `data-testid="budget-total"` with "Dépensé", "Objectif" (or "Pas d'objectif"), a progress bar, "Moyenne 3 mois", "Moyenne 12 mois".
- `budget-auto-share`: `data-testid="auto-share"`: "<p> % classées automatiquement" (or "Pas encore de transaction ce mois-ci"), "Objectif 90 %", counts auto, manual, à classer.
- `budget-lines`: one `data-testid="budget-line"` per category with `aria-label` = category label: actual, target, bar (warn or crit tone over target), averages. Only personal transactions count, transfers are left out, other currencies are converted to EUR.
- `budget-queue`: section "À classer", `data-testid="uncategorized-count"` ("<n> transactions à classer"), `data-testid="uncategorized-queue"` showing one `data-testid="uncategorized-item"` at a time. Chips in `role=group[name="Choisir une catégorie"]` (keys 1 to 9 pick a chip while focus is in the queue), button "Passer", checkbox "Afficher aussi les entrées" (off by default: the queue and `uncategorized-count` list outgoing transactions only, ticking it adds the incoming ones; it resets to off when the month changes and stays visible with "Tout est classé" when only inflows remain; budget totals are unchanged), checkbox "Toujours classer ainsi" revealing the textbox "Le libellé contient" (prefilled). Toasts "Transaction classée" or "Règle créée". After a rule, `data-testid="rule-apply-offer"` with "Appliquer à <n> transactions" when older transactions match.
- `budget-links`: heading "Rapprochements Dépenses", cards `data-testid="expense-link-suggestion"` with the button "Confirmer" (`aria-label="Confirmer le rapprochement avec <label>"`), toast "Rapprochement enregistré". Only suggestions of the selected month. `data-testid="unlinked-expenses"` counts perso Dépenses items without a transaction, link "Voir les dépenses". Dépenses items are never added to the totals.
- `budget-empty`: without an account: "Importe un relevé pour suivre ton budget." and the link "Importer un relevé".

## How to get to it (user POV)

- Accueil card "Budget", Réglages card "Budget", link "Voir le budget" on the transactions screen, or `/budget`.

## Driving it with proof CLI and Playwright

Preconditions: backup `fixtures/releves/base-backup.json` imported, then `fixtures/releves/revolut-2026-11.csv` and `fixtures/releves/lcl-2026-11.csv` imported as Perso accounts ("Revolut", "LCL"); for December figures also `fixtures/budget/revolut-2026-12.csv` into "Revolut".

- Proof CLI: `proofs/budget.json` (viewport 390x844): imports the two November statements, opens `/budget?mois=2026-11`, ticks "Toujours classer ainsi", taps the chip "Courses", then walks the categories, debts, Accueil and Réglages screens.
- Playwright: `e2e/budget.spec.ts` (local) and `e2e-instance/budget.spec.ts` (instance). Both call `page.clock.setFixedTime(new Date("2026-12-15T10:00:00"))` before the first navigation so "the current month" is December 2026, and share the flow in `e2e/support/budget.flow.ts`. Expected December figures: line "Courses" 60,80 € of 300,00 €, `auto-share` at 50 %.
- Captures: `BUDGET_SHOTS_DIR=<dir> pnpm exec playwright test e2e/budget.captures.spec.ts --project=mobile` writes 360 px light and dark captures and checks there is no horizontal overflow. `e2e/layout.spec.ts` also checks the three routes at 360 px.

## Gotchas

- Rules only touch transactions without a category: a manual category always wins.
- The newest rule wins by default; use "Monter" and "Descendre" on `budget-categories.md` to change the order.
- Amounts use `Intl` spaces (narrow no-break): match with `\s`.
- Always fix the clock in Playwright, the budget month depends on today.
