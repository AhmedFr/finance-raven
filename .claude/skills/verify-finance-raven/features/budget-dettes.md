# budget-dettes

Debts at `/budget/dettes`: what you still owe, repayments by hand or from a bank transaction, and the projected end date. Amounts are in EUR. Also called "les dettes", "les remboursements".

## Sub-features

- `debts-list`: cards `data-testid="debt-card"` with `aria-label` = creditor: amount, `data-testid="debt-remaining"` ("Reste <amount>"), repaid, a progress bar, `data-testid="debt-projection"` ("Fin prévue : <mois année>", "Rythme inconnu", "Remboursée"). Empty text "Aucune dette enregistrée.".
- `debts-drawer`: button "Ajouter une dette", dialog "Dette" with "Créancier", "Montant (€)", "Date de début", checkbox "Échéancier mensuel" revealing "Mensualité (€)" and "Première échéance", "Enregistrer"; edit mode adds "Supprimer la dette".
- `debts-repayments`: list of repayments with "Supprimer le remboursement du <date>", form "Ajouter un remboursement" with "Date", "Montant (€)", button "Ajouter".
- `debts-suggestions`: inside the card, `data-testid="repayment-suggestion"` (transaction label, date, amount) with the button "Confirmer" (`aria-label="Confirmer le remboursement <label>"`), toast "Remboursement enregistré". A suggestion appears when the creditor words are in the transaction label or the amount equals the monthly amount. On the transactions sheet, section "Dette" offers "Compter comme remboursement".

## How to get to it (user POV)

- Sub-nav "Dettes" of the Budget screens, Réglages card "Budget" link "Dettes", or `/budget/dettes`.

## Driving it with proof CLI and Playwright

Preconditions: `fixtures/releves/base-backup.json` loaded; for the suggestion also `fixtures/budget/revolut-2026-12.csv` imported (it has "Prêt Banque Exemple" at -150,00 on 2026-12-05).

- Proof CLI: `proofs/budget.json` adds a debt "Banque Exemple" (3000, from 2026-01-01) and reads `debt-remaining`.
- Playwright: `e2e/support/budget.links.ts` (`addDebt`, `confirmRepayment`, `expectDebtRemaining`): debt 3000 with a monthly schedule of 150 from 2026-01-05, confirm the suggestion, "Reste 2 850,00 €".
- Fill the form inside `role=dialog`; the date inputs are `input[type=date]` (first one is the start date).

## Gotchas

- A transaction counts for one repayment at most, across all debts.
- The projected end uses the average of the last 90 days of repayments, else the monthly amount of the schedule.
- A debt repayment transaction is excluded from the Dépenses link suggestions.
