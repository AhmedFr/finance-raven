# donnees-import

The statement import screen at `/donnees/import`: choose a bank file, the format is detected, preview, confirm. Supported: Wise CSV, Revolut CSV, LCL CSV and OFX, Indy CSV, generic OFX and generic CSV by column mapping. Every reader is `verified: false` and shows the pill "Format à confirmer". Also called "l'import", "importer un relevé".

## Sub-features

- `import-pick`: `input[type=file]` `data-testid="statement-file-input"` (accept `.csv,.ofx,.qfx,.txt`) in a drop zone "Choisis un fichier ou dépose-le ici", plus the list of supported formats with their pills.
- `import-detect`: `data-testid="reader-detected"` "Format reconnu : <label>" and `data-testid="reader-unverified"` "Format à confirmer".
- `import-mapping`: unknown file: heading "Format inconnu", form `data-testid="column-mapping"` ("Banque", "Séparateur", "Encodage", "Séparateur décimal", "Format de date", "Colonne date", "Colonne montant", "Colonne débit", "Colonne crédit", "Colonne libellé", "Colonne contrepartie", "Colonne solde", "Devise"), submit "Lire le fichier". The mapping is saved per bank and reused: the same file is then recognized without the form.
- `import-account`: per currency, select `data-testid="import-account"` ("Compte", accounts of that currency plus "Nouveau compte"). With no account of that bank and currency, the new account form is preselected: "Nom du compte" (default `<bank> <currency>`) and "Usage" (default Perso).
- `import-preview`: `data-testid="import-preview"` with `preview-new` ("<n> nouvelles transactions"), `preview-duplicates` ("<n> déjà importées"), `preview-transfers` ("<n> virements internes"), period, end balance. Buttons "Confirmer l'import" and "Annuler".
- `import-summary`: `data-testid="import-summary"` ("<n> transactions ajoutées", "<d> doublons ignorés", "<t> virements internes"), link "Voir les transactions", button "Importer un autre relevé".

## How to get to it (user POV)

- Réglages, card "Données", link "Importer un relevé", or `/donnees/import`.

## Driving it with proof CLI and Playwright

Fixtures (all invented, month 2026-11) in `fixtures/releves/`: `wise-eur-2026-11.csv` (account "Wise EUR", Pro), `revolut-2026-11.csv` ("Revolut", Perso), `lcl-2026-11.csv` ("LCL", Perso, windows-1252), `indy-2026-11.csv` ("Indy", Pro), `revolut-2026-11-chevauchement.csv` (overlap: 2 new rows, the others duplicates), `autre-banque-2026-11.csv` (unknown format, mapping screen), `base-backup.json` (backup version 4 with the profile and the entries the reconciliation needs). Seed: landing import of `base-backup.json`, then Réglages, "Importer un relevé".

- Whole flow: `~/.claude/bin/proof run proofs/releves.json --strict --viewport 390x844 --base-url http://localhost:4180` (landing import, four imports with detection, preview and summary shots, transactions, suggestions, Encaissements, Impôts). The proof CLI has no select step: the Usage select is driven with the keys `click`, `press ArrowUp`, `press Enter` on `role=combobox[name="Usage"]` (Pro is the option above Perso).
- Fill the new account name with `role=textbox[name="Nom du compte"]`; upload with `{ "upload": ["[data-testid=\"statement-file-input\"]", "fixtures/releves/<file>"] }`.
- Playwright: `e2e/releves.spec.ts` (four files timed under 120 s, overlap reimport gives exactly 2 new rows, the unknown file mapping saved then reused, reload keeps the count). Shared helpers in `e2e/support/releves*.ts`. Instance mode: `e2e-instance/releves.spec.ts`.

## Gotchas

- Expected counts: Wise 4 rows, Revolut 8, LCL 4, Indy 3, so 19 transactions; the overlap file adds 2, total 21. The LCL import finds 1 internal transfer (the Wise outflow of 1500 and the LCL inflow of 1500). The unknown file count is its number of data rows.
- Re-importing the same file adds 0 transactions (fingerprints). The preview is the check, not the summary.
- Local mode keeps statements in the IndexedDB database `finance-raven-releves`, not in `localStorage`: clearing `localStorage` alone does not empty them.
- A statement file is stored only on an instance (with its sha256). In local mode the file is read and dropped.
- Dark mode and the 360 px overflow check need Playwright, not the proof CLI.
