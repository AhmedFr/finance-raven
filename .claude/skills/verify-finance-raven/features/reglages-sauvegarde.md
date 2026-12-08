# reglages-sauvegarde

The settings screen at `/reglages`: profile, rates, sources, installation and sharing hints, and the backup card (export the data as a JSON file, import one) plus a "Zone sensible" to reset everything. The backup file now includes the Bascule data (version 2) and still accepts version 1 files. Also called "les paramètres" or "l'export".

## Sub-features

- `settings-profile`: activity, "Date de création", "Déclaration URSSAF", fiscal parts, budget.
- `settings-sources`: rename a source, change currency and zone, delete one.
- `backup-export`: "Exporter (JSON)" downloads `finance-raven-<date>.json` and records the export date.
- `backup-import`: "Importer une sauvegarde" asks before replacing the data.
- `settings-reset`: "Zone sensible" deletes local data.

## How to get to it (user POV)

- Dock link "Réglages", or `/reglages`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `backup-export`: Playwright `page.waitForEvent("download")` around a click on `role=button[name="Exporter (JSON)"]`; read the file and check `"version": 2` and a `bascule` key.
- `backup-import`: `{ "upload": ["input[type=file]", "<path to a backup file>"] }` then click "Remplacer".
- `settings-profile`: `{ "goto": "/reglages" }`, `{ "shot": "reglages" }`.

## Gotchas

- Import replaces the data after a confirmation: never run it on a context you want to keep.
- Never commit a real backup file; use the demo data to produce one.
- A source used by an entry cannot be deleted; deleting an unused one also removes its Bascule projection and its links in activities.
