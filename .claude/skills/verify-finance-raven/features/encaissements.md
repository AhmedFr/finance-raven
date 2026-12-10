# encaissements

The entries screen at `/encaissements`: receipts grouped by month, received or planned, in EUR, USD, GBP or CHF with the EUR value to declare. A floating button adds an entry, a row opens it for editing, and a bar shows the cumulative net. Also called "la liste des factures" or "les entrées".

## Sub-features

- `entries-list`: month groups with one row per entry (source, label, amounts).
- `entries-add`: "Ajouter un encaissement" opens a dialog with "Date d'encaissement", "Source", "Montant facturé", "Devise", "Statut", "Client".
- `entries-edit`: open a row to change or delete it.
- `entries-net-cumul`: "Voir le net cumulé" opens the cumulative card.
- `entries-year`: year switch.

## How to get to it (user POV)

- Mobile: dock tab "Pro" or "Plus" sheet, link "Encaissements". Desktop: sidebar section "Pro", link "Encaissements". Or `/encaissements`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `entries-list`: `{ "goto": "/encaissements" }`, `{ "expectVisible": "text=Acme Inc." }`, `{ "shot": "liste" }`.
- `entries-add`: `{ "click": "role=button[name=\"Ajouter un encaissement\"]" }`, `{ "expectVisible": "role=dialog" }`, fill "Montant facturé" then click `role=button[name="Ajouter"]`.

## Gotchas

- Months that have not happened yet hold "prévu" entries; their EUR value is an estimate until a rate is entered.
- Foreign currency entries show an editable rate; without it the profile rate is used.
