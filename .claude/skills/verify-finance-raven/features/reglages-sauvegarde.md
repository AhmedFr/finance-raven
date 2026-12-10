# reglages-sauvegarde

The settings screen at `/reglages`: profile, rates, sources, installation and sharing hints, and the backup card (export the data as a JSON file, import one) plus a "Zone sensible" to reset everything. The backup file is version 9 (adds `guide`: skipped checklist steps, hidden checklist, tour status, hidden page intros): the Bascule data (`bascule`, `expenses`), the `caisses` (version 5), the `budget` (categories, rules, total target, debts with repayments), the `patrimoine` (assets with their value history, version 7), the `control` data (declarations and journal, version 8) plus the statements data (`statements`: accounts, statements, transactions, balances, mappings, without the original files). It still accepts version 1 to 8 files: files before version 9 keep the device's guide progress; versions 1 to 6 keep the current assets (they predate them, on the device and on an instance), versions 1 to 7 get empty control data; versions 4 and 5 get the default categories and no rules or debts, versions 1, 2 and 3 keep the current budget and leave the statements untouched. A version 6 or 7 file whose rule, purchase, subscription or transaction points at an unknown category is refused. A card "Données" (after "Instance" on an instance) links to the screens of `donnees-comptes.md`, `donnees-import.md` and `donnees-transactions.md`. Also called "les paramètres" or "l'export".

In instance mode (see `instance.md`) the screen changes: the header eyebrow reads "Données sur ton instance", an "Instance" card shows the signed-in e-mail, the sync status, the passkey count and the buttons "Ajouter une passkey" and "Se déconnecter", and the backup lede says the data lives on the instance. Export is unchanged.

## Sub-features

- `settings-profile`: activity, "Date de création", "Déclaration URSSAF", fiscal parts, budget.
- `settings-sources`: rename a source, change currency and zone, delete one.
- `backup-export`: "Exporter (JSON)" downloads `finance-raven-<date>.json` and records the export date.
- `backup-import`: "Importer une sauvegarde" asks before replacing the data. On an instance the confirmation ends with "Remplacer les données de ton instance ?", "Remplacer" sends the file to the server and the notice "Sauvegarde importée sur ton instance." appears; offline it fails with "Hors ligne : import impossible.".
- `instance-card` (instance mode only): `[data-testid="instance-user"]` "Connecté en tant que <e-mail>", `[data-testid="sync-status"]`, passkey count, "Ajouter une passkey", "Se déconnecter".
- `settings-guide`: card "Guide" first in the screen, buttons "Faire le tour", "Afficher « Bien démarrer »" (shows the checklist and goes to `/`), "Réafficher les explications des pages" (disabled while no intro is hidden), see `guide.md`.
- `settings-data`: card "Données" with links "Importer un relevé", "Comptes", "Transactions".
- `settings-budget`: card "Budget" right after "Données" with links "Budget du mois", "Catégories et règles", "Dettes".
- `settings-reset`: "Zone sensible" deletes local data, statements included.

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Réglages". Desktop: sidebar section "Données", link "Réglages". Or `/reglages`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `backup-export`: Playwright `page.waitForEvent("download")` around a click on `role=button[name="Exporter (JSON)"]`; read the file and check `"version": 5` and the `bascule`, `expenses`, `budget` and `statements` keys.
- `backup-import`: `{ "upload": ["input[type=file]", "<path to a backup file>"] }` then click "Remplacer".
- `settings-profile`: `{ "goto": "/reglages" }`, `{ "shot": "reglages" }`.

## Gotchas

- On an instance the import replaces the data of the instance for every device, not only this browser. Run it on a throwaway compose project.
- Import replaces the data after a confirmation: never run it on a context you want to keep.
- Never commit a real backup file; use the demo data to produce one.
- A source used by an entry cannot be deleted; deleting an unused one also removes its Bascule projection and its links in activities.
