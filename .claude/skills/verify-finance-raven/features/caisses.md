# caisses

The envelopes ("caisses") screens: `/caisses`, `/caisses/regle`, `/caisses/<id>`, plus the proposal sheet that appears after a receipt or a tax payment. A caisse is an allocation of money, not a bank account. Also called "les caisses", "la règle de répartition", "la répartition".

## Sub-features

- `caisses-setup`: `/caisses` not set up shows the card "Créer tes caisses" and the button "Créer mes caisses" (creates Réserve fiscale, Vie courante, Précaution, Projets, Achat immobilier, then opens `/caisses/regle`).
- `caisses-overview`: `data-testid="unallocated"` ("Non affecté", "Sur tes comptes", "Dans tes caisses", can be negative), reserve card with `data-testid="reserve-alert"` when low, list "À répartir" (`data-testid="pending-proposal"`, buttons "Répartir" and "Ignorer"), rows `data-testid="envelope-row"` (link to `/caisses/<id>`, `data-testid="envelope-amount"`, progressbar, projected date), buttons `aria-label="Monter <label>"` and `"Descendre <label>"`, "Ajouter une caisse".
- `caisses-envelope-form`: Drawer with "Nom", "Type", "Objectif", "Date visée", "Compte" (statement accounts, "Aucun compte"), submit "Enregistrer".
- `caisses-envelope-detail`: `/caisses/<id>`: "Modifier", "Supprimer la caisse" then "Confirmer la suppression", form "Ajouter un mouvement" ("Montant" may be negative, "Date", "Type" "Mouvement" or "Montant de départ", submit "Ajouter"), rows `data-testid="allocation-row"` with delete `aria-label="Supprimer le mouvement du <date>"`.
- `caisses-reserve-suggestion`: `/caisses/regle`, card "Combien garder pour les impôts" (`data-testid="reserve-suggestion"`, before step 1): suggested whole percent for the current year, or for `?annee=<year>` (current year to current year + 3, linked from the plan page; another year adds "Ce pourcentage est pour <year>..."), expected revenue (received, planned, projected), social contributions, CFP, income tax or versement libératoire, total, exact percent rounded up, CFE excluded, links to Bascule and Encaissements, FxNote when a foreign currency is ahead. "Appliquer" fills step 1 of the draft (and picks the reserve envelope when none is chosen); the saved rule changes only with "Enregistrer la règle". Status line: "... est rempli à l'étape 1 ..." then "Ta règle garde déjà N %". Without expected revenue, the card links to add a projection or a planned receipt.
- `caisses-goal-date`: the note under a goal gives the estimated month and its basis: "selon tes encaissements à venir" (planned and projected receipts run through the rule), "selon ton rythme des 3 derniers mois", "Pas atteint d'ici <mois> avec tes encaissements à venir" or "Pas de rythme pour estimer".
- `caisses-rule`: `/caisses/regle`: "1. Réserve fiscale" ("Pourcentage du brut"), "2. Vie courante" ("Montant fixe"), "3. Le reste" (`Pourcentage pour <label>`, checkbox `S'arrête à l'objectif pour <label>`, `Retirer <label>`, "Ajouter une caisse au reste"), "Répartir les encaissements à partir du", live example ("Exemple sur un encaissement de", rows `data-testid="example-line"`, `data-testid="example-unallocated"`), "Enregistrer la règle" (toast "Règle enregistrée", disabled while `role="alert"` issues exist).
- `caisses-proposal`: Drawer opened right after a receipt is confirmed, created or marked received (title "Répartir cet encaissement", lines `data-testid="split-line"` with input `Montant pour <label>`, `data-testid="split-unallocated"`, "Virements à faire" rows `data-testid="transfer-line"`, buttons "Valider la répartition" and "Plus tard") or after a tax payment suggestion is confirmed (title "Sortie de la réserve fiscale", "Valider la sortie"). Toasts "Répartition enregistrée", "Sortie enregistrée".
- `caisses-entry-points`: Accueil card "Caisses" (after the "À garder sur ton compte" hero; link "Créer mes caisses" or "Voir les caisses"), Réglages card "Caisses" with links "Caisses" and "Règle de répartition", Accueil check "Réserve fiscale trop basse".

## How to get to it (user POV)

- Réglages, card "Caisses", link "Caisses", or the Accueil card, or `/caisses`. The proposal sheet is reached by confirming a suggestion on `/donnees/transactions`.

## Driving it with proof CLI and Playwright

Preconditions: seed of `donnees-import.md` (base backup plus the four statements), because the example amounts come from the Wise receipt "Mission novembre" (3000 EUR) and the URSSAF payment on Indy (1234 EUR).

- Scenario: create the caisses; Précaution goal 500; Réserve fiscale linked to the account "Indy" with an opening movement ("Montant de départ") of 1000 dated 2026-11-01; rule 25 % of gross to the reserve, 1000 fixed to Vie courante, remainder Précaution 60 % (stops at goal), Projets 40 %, Achat immobilier 0 %.
- Confirming the receipt suggestion proposes 750, 1000, 500, 750, 0 and Non affecté 0, with the transfer "Wise EUR vers Indy" 750. After validation: Réserve fiscale 1 750,00 €, Vie courante 1 000,00 €, Précaution 500,00 €, Projets 750,00 €. Confirming the URSSAF suggestion proposes 1 234,00 € out of the reserve; after validation Réserve fiscale 516,00 €.
- Amounts are formatted with narrow no-break spaces: read them from `data-testid` and parse to a number, never compare raw strings.
- Playwright: `e2e/caisses.spec.ts` (local), `e2e-instance/caisses.spec.ts` (instance, also reads `/api/state`), `e2e/caisses.captures.spec.ts` with `CAISSES_SHOTS_DIR` (360 px, light and dark). Helpers in `e2e/support/caisses.*.ts`. Ports: `E2E_PORT` (default 4173) and `LOCAL_PORT` (default 4175).
- Proof: `~/.claude/bin/proof run proofs/caisses.json --strict --viewport 390x844 --base-url http://localhost:4180`. Selects are driven by clicking then typing the first letters of the option; amounts are checked in ARIA snapshots, not with `expectText`.

## Gotchas

- Do not assert `reserve-alert` in e2e: the amount due depends on the real date.
- The caisses data lives in the store (`caisses`, backup version 5) and in the instance state document, not in IndexedDB.
- The proposal opens only when caisses are set up, the rule is not empty (receipt) or a reserve exists (tax), and the item has no allocation yet.
- Validating twice is not possible: a validated receipt no longer appears in "À répartir". Re-seed to try again.
