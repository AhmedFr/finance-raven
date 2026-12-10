# controle

The accounting control screens: `/controle` (checklist), `/controle/declarations` (URSSAF declarations) and `/controle/journal` (change journal). Works in local and instance mode. Also called "le contrôle", "les points de contrôle", "le livre des recettes", "le journal".

## Sub-features

- `controle-points`: h1 "Contrôle", `nav[aria-label="Sections Contrôle"]` with "Points", "Déclarations", "Journal", list `data-testid="control-points"` of eight items `data-testid="control-point-<id>"` (ledger, reconciled, pro_account, declarations, declared_vs_calculated, documents, journal, dossier), each with a status badge ("OK", "À vérifier", "À faire", "Non applicable") and a fix link.
- `controle-ledger`: section `id="livre"`, select "Année" ("Toutes les années" by default), `data-testid="ledger-count"`, button "Télécharger le livre des recettes" (CSV `livre-des-recettes-<année|tout>.csv`, header line = the legal columns joined by `;`).
- `controle-reconciliation`: `data-testid="reconciliation-share"` and the list `data-testid="unreconciled-list"` with the link "Rapprocher dans les transactions".
- `controle-dossier`: section `id="dossier"`, button "Télécharger le dossier zip" (`dossier-controle-<date>.zip`: Bascule CSVs plus `controle/livre-des-recettes.csv`, `controle/rapprochements.csv`, `controle/declarations.csv`, `controle/journal.csv`).
- `controle-declarations`: one `data-testid="declaration-card"` per URSSAF period (`aria-label="Déclaration <période>"`, newest first) with calculated CA, declared CA, `data-testid="declaration-diff"`, status pill, `data-testid="declaration-proof"`, button "Déclarer" or "Modifier".
- `controle-declaration-form`: dialog with "CA déclaré", "Cotisations déclarées", "Déclarée le", radios "Aucune", "Fichier", "Référence" (file input "Fichier de preuve", text "Numéro ou texte de référence"), "Enregistrer", "Supprimer" then "Confirmer la suppression". Toast "Déclaration enregistrée". Local mode keeps the file name and the sha256 only; instance mode uploads the file and shows "Télécharger la preuve".
- `controle-journal`: filters "Type", "Du", "Au", "Rechercher", list `data-testid="journal-list"` of `data-testid="journal-event"`, note `data-testid="journal-dropped"`, button "Exporter le journal".
- `controle-settings`: Réglages card "Contrôle" with links "Points de contrôle", "Déclarations URSSAF", "Journal des modifications".

## How to get to it (user POV)

- Nav: sidebar or "Plus" sheet, section Pro, links "Contrôle", "Déclarations", "Journal"; also the Réglages card "Contrôle", or `/controle`. The Accueil card "À vérifier" shows "N points de contrôle à traiter" with a link to `/controle` when a point is "À faire". The sub-nav switches between the three screens.

## Driving it with proof CLI and Playwright

Preconditions: seed of `donnees-import.md` (base backup plus the four statements). The e2e fixes the clock at 2026-12-15 (`page.clock.setFixedTime`).

- Expected badges on that data (local mode): ledger OK, reconciled À vérifier (no receipt is reconciled), pro_account OK (Wise EUR and Indy are Pro), declarations À faire (closed periods without declaration), declared_vs_calculated Non applicable, documents À vérifier (local mode keeps hashes only), journal OK, dossier OK. After declaring "oct. 2026" with a reference, declared_vs_calculated becomes OK (declared CA defaults to the calculated 2 500 EUR) and declarations stays À faire.
- Playwright: `e2e/controle.spec.ts`, `e2e/controle.captures.spec.ts` with `CONTROLE_SHOTS_DIR` (360 px, light and dark), helpers in `e2e/support/controle.*.ts`. Ports: `E2E_PORT` (default 4173) and `LOCAL_PORT` (default 4175).
- Proof: `~/.claude/bin/proof run proofs/controle.json --strict --viewport 390x844 --base-url http://localhost:4180`. The declaration card is picked with `[data-testid="declaration-card"]:has-text("oct. 2026")`.

## Gotchas

- Journal events recorded under a fixed clock share the same timestamp: do not rely on their order in e2e, filter by text.
- In instance mode a new declaration with a file is saved first without proof (to get its id), then the file is uploaded and the declaration saved again: the journal shows two "Déclaration enregistrée" events.
- The declaration data and the journal live in the store (`control`, backup version 7) and in the instance state document; only proof files go to `/api/declarations/proofs`.
- The "Pas encore due" status applies to the current and future periods; the first period after creation lasts four months.
