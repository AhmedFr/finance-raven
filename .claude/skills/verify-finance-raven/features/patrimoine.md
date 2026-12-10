# patrimoine

Net worth and hand-entered assets: `/patrimoine` (the total, its breakdown, the monthly curve, the accounts, the assets) and `/patrimoine/biens` (assets CRUD). Also called "le patrimoine net", "les biens", "la valeur nette".

## Sub-features

- `patrimoine-total`: `data-testid="patrimoine-total"`, h1 "Patrimoine net". Net worth = account balances in EUR at today + latest asset values - debts remaining - taxes due (URSSAF, income tax, CFE keep aside). Accounts without balance or without exchange rate are left out; the note "<n> compte(s) sans solde" counts them.
- `patrimoine-breakdown`: `data-testid="patrimoine-breakdown"`, rows Comptes, Biens, Dettes, Impôts dus (signed).
- `patrimoine-curve`: card "Évolution" (`data-testid="patrimoine-curve"`), at most 24 months, labelled "hors impôts dus"; `role="img"` with a summary; empty state "Importe des relevés pour voir l'évolution.".
- `patrimoine-accounts`: card "Comptes" (bank, label, scope badge, original amount and EUR, date, or "Solde inconnu" / "Taux manquant"), link "Gérer les comptes".
- `patrimoine-assets`: card "Biens", latest values, link "Gérer les biens".
- `assets-list`: `/patrimoine/biens`, h1 "Biens", cards `data-testid="asset-card"` (`aria-label` = label) with `data-testid="asset-value"` (latest value) and its date; empty state "Aucun bien enregistré.".
- `assets-add`: button "Ajouter un bien", Drawer "Bien" with "Nom", "Type" (Immobilier, Placement, Véhicule, Autre bien), "Valeur (€)", "Date de la valeur", "Enregistrer"; toast "Bien ajouté".
- `assets-edit`: tap a card: Drawer "Bien" with "Nom", "Type", the history (date, amount, "Supprimer la valeur du <date>", disabled on the last value), form "Ajouter une valeur" ("Date", "Montant (€)", "Ajouter"; the same date replaces the amount), toast "Valeur enregistrée", "Enregistrer", "Supprimer le bien" (toast "Bien supprimé").
- `patrimoine-subnav`: `nav[aria-label="Sections Patrimoine"]` with "Vue d'ensemble" and "Biens".

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Patrimoine" or "Biens". Desktop: sidebar section "Patrimoine". Accueil tile "Patrimoine net", link "Voir le patrimoine". Or `/patrimoine`, `/patrimoine/biens`.

## Driving it with proof CLI and Playwright

Preconditions: seed of `donnees-import.md` (base backup plus the four statements) for a non-empty total; the demo data also carries two assets ("Appartement", "Assurance vie").

- Playwright: `e2e/patrimoine.spec.ts` (clock fixed at 2026-12-15 with `page.clock.setFixedTime`; dashboard arithmetic, add "Voiture test" 8 000 EUR at 2026-12-01 then a value 7 500 EUR at 2026-12-10, `asset-value` and `patrimoine-total` follow, deletion, `/echeances`, missing statement alert), `e2e/patrimoine.captures.spec.ts` with `PATRIMOINE_SHOTS_DIR` (360 px light and dark of `/`, `/patrimoine`, `/patrimoine/biens`, `/echeances` and the "Plus" sheet; 1280 px of `/` and `/patrimoine`), `e2e-instance/patrimoine.spec.ts` (asset stored in `data.patrimoine.assets`, survives a reload). Helpers in `e2e/support/patrimoine.*.ts` and `e2e/support/money.ts` (`parseEuros` reads "1 234,56 €" and negatives).
- Proof: `~/.claude/bin/proof run proofs/patrimoine.json --strict --viewport 390x844 --base-url http://localhost:4180` (same seed as `proofs/caisses.json`, then Accueil tiles, "Plus" sheet, `/patrimoine`, add a bien, `/echeances`). The "Type" select is driven by clicking then typing "V" and Tab.
- Amounts are formatted with narrow no-break spaces and comma decimals: parse them, never compare raw strings. Rows may show debts and taxes with or without a minus sign: take the absolute value when checking the arithmetic.

## Gotchas

- Asset data lives in the store (`patrimoine.assets`, backup version 7) and in the instance state document, not in IndexedDB.
- Debts come from the Budget (`budget.debts`): the remaining amount of each debt is subtracted from the net worth.
- The curve leaves taxes out on purpose, the total includes them.
- The patrimoine screen waits for the statements to load: wait for `patrimoine-total` before reading it.
