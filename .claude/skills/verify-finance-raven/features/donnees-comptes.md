# donnees-comptes

The accounts screen at `/donnees/comptes`: bank accounts (pro or perso), their balance and the date of the last imported statement. Reached from the Réglages card "Données" (link "Comptes") or from the sub-nav `nav[aria-label="Sections Données"]`. Also called "les comptes" or "les comptes bancaires".

## Sub-features

- `comptes-list`: rows `data-testid="account-row"` with the label, the bank, a usage pill (Pro, Perso), `data-testid="account-balance"` and "Dernier relevé : <date>" or "Aucun relevé importé". Empty state with the link "Importer un relevé".
- `comptes-add`: button "Ajouter un compte" opens a Drawer (`role=dialog`) with "Banque", "Nom du compte", "Devise", "Usage" (Pro, Perso), "Type" (Courant, Épargne, Investissement), "Solde d'ouverture", "Date du solde d'ouverture", submit "Enregistrer".
- `comptes-edit`: a row opens the same Drawer, with "Supprimer le compte" (refused while the account has transactions).
- `comptes-balance`: the balance is the end balance of the latest statement, else the opening balance plus the transactions after it, else empty.

## How to get to it (user POV)

- Réglages, card "Données", link "Comptes", or `/donnees/comptes`. Local mode and instance mode behave the same; only the storage differs (IndexedDB database `finance-raven-releves` locally, Postgres on an instance).

## Driving it with proof CLI and Playwright

Preconditions: onboarded profile and imported statements. Seed recipe: import `fixtures/releves/base-backup.json` from the landing ("J'ai une sauvegarde", then "Remplacer"), then import the four files of `fixtures/releves/` through `donnees-import.md` (accounts "Wise EUR" Pro, "Revolut" Perso, "LCL" Perso, "Indy" Pro).

- `comptes-list`: `{ "goto": "/donnees/comptes" }`, `expectVisible` `[data-testid="account-row"]` and `[data-testid="account-balance"]`, `aria`, `shot`. Scenario `proofs/releves.json` covers it after the imports.
- Overflow and dark mode at 360 px: `RELEVES_SHOTS_DIR=<dir> pnpm exec playwright test e2e/releves.captures.spec.ts --project=mobile` (light and dark, full page, asserts `scrollWidth <= 360`).

## Gotchas

- The balance of a statement-less account depends on its opening balance date: it is the balance at the START of that date.
- Do not call a bank "Wise" and import a Revolut file into it: the account choice is per file and per currency, the preview shows what will be added.
