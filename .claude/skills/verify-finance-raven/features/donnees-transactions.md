# donnees-transactions

The transactions screen at `/donnees/transactions`: every imported operation, internal transfers, and the reconciliation suggestions. Also called "les transactions", "les rapprochements".

## Sub-features

- `transactions-list`: `data-testid="transactions-count"` ("<n> transactions"), rows `data-testid="transaction-row"` with badges `data-testid="transfer-badge"` "Virement interne", "Encaissement rapproché" and the tax label.
- `transactions-filters`: select "Compte", `input[type=month]` "Mois", select "Usage" (Tout, Pro, Perso), checkboxes "À rapprocher" and "Virements internes".
- `transactions-suggestions`: section "Rapprochements proposés", cards `data-testid="suggestion"` each with a button "Confirmer"; the toast "Rapprochement enregistré". A receipt suggestion turns a "prévu" entry into "Reçu" (date and amount of the bank transaction), a tax suggestion ticks the URSSAF, income tax or CFE period as paid.
- `transactions-transfers`: a row opens a Drawer with "Dissocier le virement", "Associer à un virement" (candidates, button "Associer").
- `transactions-new-entry`: Drawer "Créer un encaissement" (select "Source", field "Libellé", submit "Créer l'encaissement").

- `transactions-category`: rows show `data-testid="category-badge"` with the category label when classified; the screen has the link "Voir le budget" (`/budget`).
- `transactions-sheet-category`: in the row sheet, section `aria-label="Catégorie"`: select "Catégorie" ("Non classée" and the active categories), note "Classée par une règle", textbox "Le libellé contient" (prefilled) and button "Toujours classer ici" (needs a category) which creates a rule and classifies the transaction.
- `transactions-sheet-links`: outflows only. Section `aria-label="Dépenses"`: "Rapprochée de <label>" with "Dissocier", or suggestions with "Associer" (`aria-label="Associer à <label>"`) and "Créer un achat". Section `aria-label="Dette"` when a repayment is suggested: "Remboursement de <creditor> ?" with "Compter comme remboursement".

## How to get to it (user POV)

- Réglages, card "Données", link "Transactions", or `/donnees/transactions`, or the link "Voir les transactions" after an import.

## Driving it with proof CLI and Playwright

Preconditions: seed of `donnees-import.md` (base backup and the four statements).

- Suggestions: after the four imports, two are expected: the Wise inflow of 3000 EUR matches the prévu entry "Mission novembre" (Client Nord, 2026-11-05), the Indy outflow "PRLV SEPA URSSAF ILE DE FRANCE" matches the October 2026 URSSAF period (due 2026-11-30). `proofs/releves.json` clicks `[data-testid="suggestion"] >> role=button[name="Confirmer"]` twice, then checks `/encaissements` shows "Mission novembre" and `/impots` has the switch "Payé · oct. 2026".
- Rule from a transaction: click `role=button[name="Ouvrir la transaction Supermarché Casino"]`, select "Courses" in the dialog select "Catégorie", click "Toujours classer ici" (match "SUPERMARCHE CASINO"), close with Escape, the row shows `category-badge` "Courses" (`e2e/support/budget.rules.ts`).
- Transfers: check "Virements internes": two rows (Wise outflow, LCL inflow), both with "Virement interne".
- Playwright: `e2e/releves.spec.ts` (year 2026 chosen with the year switch `role=group[name="Année"]` since the real date can be later).

## Gotchas

- The base backup marks every URSSAF period due before 2026-11-01 as paid, so only October 2026 can be ticked by a payment.
- Transfers are neither income nor expense: they never produce a receipt or tax suggestion.
- Confirming a suggestion writes to the entries and the paid flags too: re-seed to try again.
