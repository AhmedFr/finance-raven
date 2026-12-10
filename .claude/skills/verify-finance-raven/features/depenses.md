# depenses

The expenses screen at `/depenses`: purchases and subscriptions, pro and perso, with dated prices (a plan change from a given date, a cancellation). Pro expenses feed the default "Charges annuelles" of the Bascule simulator and the accountant dossier. Also called "les dépenses", "les abonnements" or "les achats".

## Sub-features

- `depenses-kpis`: three tiles `data-testid="kpi-spent-month"` ("Dépensé ce mois-ci"), `kpi-subs-now` ("Abonnements par mois") and `kpi-subs-next` ("Après le <date>" with the monthly total after the next change, or "Abonnements à venir" with "Aucun changement prévu").
- `depenses-filter`: `role=radiogroup[name="Filtrer par usage"]` with radios "Tout", "Pro", "Perso" (`aria-checked`); KPIs, upcoming changes, subscriptions and purchases follow it.
- `depenses-upcoming`: Card "Changements à venir", `role=list[name="Changements à venir"]`, one `data-testid="upcoming-change"` per change ("<label> : 10 € / mois vers 20 € / mois le <date>", "<label> : fin le <date>"), empty text "Aucun changement prévu.".
- `depenses-subscriptions`: Card "Abonnements", button "Ajouter un abonnement", rows `data-testid="subscription-row"` with current price, scope, category, next change, "Terminé le <date>" pill. Row buttons "Modifier <label>", "Changer de formule pour <label>", "Résilier <label>", "Supprimer <label>" (arms to "Confirmer la suppression de <label>"). The dialog "Nouvel abonnement" has "Nom de l'abonnement", "Usage", "Catégorie", "Formule", "Montant", "Devise", "Période", "Date de début"; in edit mode the list "Historique des tarifs".
- `depenses-price-change`: dialog "Changer de formule" with "Nouvelle formule", "Montant", "Devise", "Période", "Date d'effet" (default first day of next month) and the button "Programmer le changement". While the date is after the subscription end date, a warning `data-testid="price-change-after-end"` (`role=status`) reads "Cet abonnement se termine le <date> : un changement après cette date ne s'appliquera jamais."; submitting then shows `role=alert` "Choisis une date d'effet au plus tard le jour de fin, ou reprends d'abord l'abonnement." and the dialog stays open (the store also refuses it).
- `depenses-cancel`: dialog "Résilier l'abonnement" with "Dernier jour" (default last day of the current month), "Confirmer la résiliation", and "Reprendre l'abonnement" when already ended.
- `depenses-purchases`: Card "Achats", button "Ajouter un achat", one section per month (aria-label = month) with its total, rows `data-testid="purchase-row"` named "Modifier l'achat <label>". Dialog "Nouvel achat" with "Date d'achat", "Libellé", "Montant", "Devise", "Usage", "Catégorie", "Notes"; edit adds "Supprimer" then "Confirmer la suppression".

- `depenses-categories`: the category selects list the user categories of the Budget (`budget-categories.md`), not a fixed list; the link "Gérer les catégories" goes to `/budget/categories`. An archived category stays shown on the items that use it.
- `depenses-bank-links`: a subscription linked to a bank transaction of the current month shows `data-testid="subscription-paid"` "Payé ce mois-ci"; a purchase linked to a transaction shows `data-testid="purchase-linked"` "Rapproché". Links are made from `/budget` ("Rapprochements Dépenses") or from the transaction sheet.

## How to get to it (user POV)

- Dock link "Dépenses" (between "Entrées" and "Impôts"; "Entrées" is the visible text of the Encaissements link), or `/depenses`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded (it has a pro "Stockage cloud" at 10 € / mois moving to 20 € / mois on the first day of next month, pro and perso purchases, a pro annual plan, a perso phone plan and a perso streaming plan ending next month).

- `depenses-kpis`, `depenses-upcoming`, `depenses-subscriptions`, `depenses-purchases`: scenario `proofs/depenses.json`: goto `/depenses`, `expectVisible` the three KPI test ids, `upcoming-change`, `subscription-row`, `purchase-row`, `aria`, `shot`.
- `depenses-purchases` (add): click `role=button[name="Ajouter un achat"]`, fill `role=dialog >> role=textbox[name="Libellé"]` and "Montant", click `role=dialog >> role=button[name="Ajouter"]`.
- `depenses-price-change`: click `role=button[name="Changer de formule pour Stockage cloud"]`, `expectVisible` `role=dialog`.
- `depenses-price-change` (after end): close with `role=dialog >> role=button[name="Annuler"]`, click `role=button[name="Changer de formule pour Streaming vidéo"]` (ends next month), fill `role=dialog >> role=textbox[name="Montant"]` with `15` and `role=dialog >> input[type=date]` with `2099-01-01`, `expectVisible` `[data-testid="price-change-after-end"]`, click `role=dialog >> role=button[name="Programmer le changement"]`, `expectVisible` `role=alert`, `aria` and `shot` `formule-apres-fin`.
- Exact amounts and dates (price change, cancel, link to the simulator): Playwright from a seeded v1 state, see `e2e/depenses.spec.ts` (dates computed from `new Date()`, amounts matched with `Intl.NumberFormat("fr-FR")` and `\s` for the narrow no-break space).
- Bank links: `e2e/budget.spec.ts` adds the subscription "Spotify" (Perso, 11,99, "Par mois", from 2026-01-01), confirms the suggestion on `/budget?mois=2026-12`, then expects `subscription-paid` on its row.
- Layout: `e2e/layout.spec.ts` checks `/depenses` at 360 px (no overflow, six dock links on one row inside the dock); it also checks that no dock label is truncated at 360 and 390 px, light and dark.

## Gotchas

- The demo dates are relative to today: the "Après le <date>" label and the upcoming list change with the calendar. Assert structure in proofs, exact values only in seeded Playwright tests.
- A price change on the 1st applies that month; any other day applies from the next month. A subscription started mid-month is charged its full first month. A cancellation inside the month still charges that month.
- Cancelling before a scheduled price change drops that change from "Changements à venir" (it falls after the last day).
- Amounts use `Intl` spaces (narrow no-break): match with `\s` or `toContainText` on a regex.
- Scope the fields to `role=dialog`: labels such as "Montant" and "Usage" exist in several drawers.
- Data is in `localStorage` (store version 3); the backup export includes `expenses` and the `budget` (categories, rules, debts).
- The dock shows "Entrées" for Encaissements; its accessible name stays "Encaissements".
