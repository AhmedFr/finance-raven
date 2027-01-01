# bascule-calendrier

First section of the Bascule tab (`/bascule/calendrier`): when the micro-entrepreneur regime stops. One row per civil year from the creation year to creation plus four, with the revenue real, planned and projected against the cap that applies (prorated the creation year, mixed-activity rule), a status per year, a summary sentence with the exit date, a projection of future receipts per source, and the key dates. Also called "le calendrier de sortie", "la bascule", "la projection" or "la frise".

## Sub-features

- `exit-summary`: sentence "Sortie obligatoire le <date>" or "Pas de sortie prévue d'ici <année>", with the basis tag (Réel or Projeté). `data-testid="exit-summary"`. With an exit date it also says "Tu peux rester en micro jusqu'au 31 décembre <N>" (N is the second year over; "Tu pouvais rester" once that date is behind).
- `exit-years`: one row per year, `data-testid="exit-year-<year>"`, with a status among "Pas de risque", "Première année au-dessus", "Sortie obligatoire" (with "le 1er janvier N") and "Régime réel" for later years; the rule is written in plain text. Micro stays open during the years over: a first year over reads "Tu peux rester en micro toute cette année et la suivante.", the year with the exit "Dernière année en micro : ...", and later years "La micro n'est plus possible." (rule: service-public.gouv.fr F32353, wording in `src/domain/exit/microStay.ts`).
- `exit-frise`: bar per year against its cap.
- `projection-add`: "Ajouter une projection" opens the dialog "Projection": "Source", "Du", "Au" (optional), "Montant mensuel", "Devise", "Décalage de paiement" ("Même mois" or "Mois suivant"), "Enregistrer".
- `projection-segments`: listed periods per source, each with "Supprimer la période"; partial months are prorated by calendar days; the receipt lands in the work month plus the lag; months that already hold an entry for that source are skipped; only receipt months from the current month on are projected.
- `projection-tag`: projected amounts carry the "Projeté" tag and a dashed style, distinct from "Réel" and "Prévu".
- `fx-note`: inside the projection card, one line per foreign currency ahead with the rate, its date and its source ("taux BCE du <date>" on an instance, "taux saisi dans Réglages" in local mode). `data-testid="fx-note"`.
- `fx-cases`: card "Et si le change bouge ?" (`data-testid="fx-cases"`, rows `fx-case-low`, `fx-case-mid`, `fx-case-high`): expected revenue of this year and the next, and the exit date, at minus 5 %, the current rate and plus 5 %. Amounts already received do not move. Hidden, like `fx-note`, when no planned or projected receipt is in a foreign currency.
- `fx-rates`: the whole screen values money still to come at the latest known rate (ECB on an instance, the profile rate in local mode).
- `keydates`: card "Dates clés": TVA base and majoré thresholds (with a projected crossing date), option VFL deadline (30 September for next year), CFE due date, micro exit date.
- `keydates-meeting`: date field "Date du RDV comptable" (saved in the store, shown in the key dates).

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Bascule". Desktop: sidebar link "Bascule". It leads to `/bascule/calendrier` (`/bascule` redirects there).
- Sub-nav link "Calendrier" from any Bascule section.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded (it has projections for Acme Inc. and Studio Nord, so the summary shows an exit date or none depending on the current year; read it, do not assume).

- `exit-summary` and `exit-years`: scenario `proofs/bascule-calendrier.json`: goto `/bascule/calendrier`, `expectVisible` `[data-testid="exit-summary"]`, `aria`, `shot`.
- `projection-add`: click `role=button[name="Ajouter une projection"]`, `expectVisible` `role=dialog`, fill `role=textbox[name="Montant mensuel"]`, fill the first `input[type=date]` of the dialog with a date next year, click `role=button[name="Enregistrer"]`, then `expectVisible` `role=button[name="Supprimer la période"]`.
- `keydates-meeting`: fill the date input labelled "Date du RDV comptable" in Playwright with `getByLabel`.
- Full flow with a seeded version 1 state: `e2e/bascule.spec.ts` (first test).

## Gotchas

- Accueil and Échéances still use the profile rate for their key dates, so on an instance with ECB rates a date there can differ from this screen.
- "Du" and "Au" are native date inputs: fill `YYYY-MM-DD`, not a typed French date.
- Projected rows depend on today: a segment that ends before the current month produces nothing.
- The exit calendar is hidden from Accueil, Encaissements and Impôts: projections must never change their numbers (check this after touching the projection code).
- Years start at the creation year, so a demo profile created last year shows last year first.
- A planned receipt whose date is behind today counts today, in the current year (it can only be cashed from now on), here, in the simulator and on /plan. Encaissements and Impôts keep the typed date.
