# depenses

The expenses screen at `/depenses`: purchases and subscriptions, pro and perso, with dated prices (a plan change from a given date, a cancellation). Pro expenses feed the default "Charges annuelles" of the Bascule simulator and the accountant dossier. Also called "les dépenses", "les abonnements" or "les achats".

## Sub-features

- `depenses-kpis`: three tiles `data-testid="kpi-spent-month"` ("Dépensé ce mois-ci"), `kpi-subs-now` ("Abonnements par mois") and `kpi-subs-next` ("Après le <date>" with the monthly total after the next change, or "Abonnements à venir" with "Aucun changement prévu").
- `depenses-filter`: `role=radiogroup[name="Filtrer par usage"]` with radios "Tout", "Pro", "Perso" (`aria-checked`); KPIs, upcoming changes, subscriptions and purchases follow it.
- `depenses-upcoming`: Card "Changements à venir", `role=list[name="Changements à venir"]`, one `data-testid="upcoming-change"` per change ("<label> : 10 € / mois vers 20 € / mois le <date>", "<label> : fin le <date>"), empty text "Aucun changement prévu.".
- `depenses-subscriptions`: Card "Abonnements", button "Ajouter un abonnement", rows `data-testid="subscription-row"` with current price, scope, category, next change, "Terminé le <date>" pill. Row buttons "Modifier <label>", "Changer de formule pour <label>", "Résilier <label>", "Supprimer <label>" (arms to "Confirmer la suppression de <label>"). The dialog "Nouvel abonnement" has "Nom de l'abonnement", "Usage", "Catégorie", "Formule", "Montant", "Devise", "Période", "Date de début"; in edit mode the list "Historique des tarifs".
- `depenses-price-change`: dialog "Changer de formule" with "Nouvelle formule", "Montant", "Devise", "Période", "Date d'effet" (default first day of next month) and the button "Programmer le changement".
- `depenses-cancel`: dialog "Résilier l'abonnement" with "Dernier jour" (default last day of the current month), "Confirmer la résiliation", and "Reprendre l'abonnement" when already ended.
- `depenses-purchases`: Card "Achats", button "Ajouter un achat", one section per month (aria-label = month) with its total, rows `data-testid="purchase-row"` named "Modifier l'achat <label>". Dialog "Nouvel achat" with "Date d'achat", "Libellé", "Montant", "Devise", "Usage", "Catégorie", "Notes"; edit adds "Supprimer" then "Confirmer la suppression".

## How to get to it (user POV)

- Dock link "Dépenses" (between "Encaissements" and "Impôts"), or `/depenses`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded (it has a pro "Stockage cloud" at 10 € / mois moving to 20 € / mois on the first day of next month, pro and perso purchases, a pro annual plan, a perso phone plan and a perso streaming plan ending next month).

- `depenses-kpis`, `depenses-upcoming`, `depenses-subscriptions`, `depenses-purchases`: scenario `proofs/depenses.json`: goto `/depenses`, `expectVisible` the three KPI test ids, `upcoming-change`, `subscription-row`, `purchase-row`, `aria`, `shot`.
- `depenses-purchases` (add): click `role=button[name="Ajouter un achat"]`, fill `role=dialog >> role=textbox[name="Libellé"]` and "Montant", click `role=dialog >> role=button[name="Ajouter"]`.
- `depenses-price-change`: click `role=button[name="Changer de formule pour Stockage cloud"]`, `expectVisible` `role=dialog`.
- Exact amounts and dates (price change, cancel, link to the simulator): Playwright from a seeded v1 state, see `e2e/depenses.spec.ts` (dates computed from `new Date()`, amounts matched with `Intl.NumberFormat("fr-FR")` and `\s` for the narrow no-break space).
- Layout: `e2e/layout.spec.ts` checks `/depenses` at 360 px (no overflow, six dock links on one row inside the dock).

## Gotchas

- The demo dates are relative to today: the "Après le <date>" label and the upcoming list change with the calendar. Assert structure in proofs, exact values only in seeded Playwright tests.
- A price change on the 1st applies that month; any other day applies from the next month. A subscription started mid-month is charged its full first month. A cancellation inside the month still charges that month.
- Cancelling before a scheduled price change drops that change from "Changements à venir" (it falls after the last day).
- Amounts use `Intl` spaces (narrow no-break): match with `\s` or `toContainText` on a regex.
- Scope the fields to `role=dialog`: labels such as "Montant" and "Usage" exist in several drawers.
- Data is in `localStorage` (store version 3); the backup export includes `expenses`.
- At 360 px the dock label "Encaissements" is ellipsized with six tabs; its accessible name stays full.
