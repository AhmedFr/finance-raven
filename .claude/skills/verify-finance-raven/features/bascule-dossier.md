# bascule-dossier

Fourth section (`/bascule/dossier`): a document-like page "Dossier pour le RDV comptable" to print or save as PDF, with six parts: 1. Situation (activity, creation date, URSSAF frequency, versement libératoire, VAT regime, activities and their status), 2. CA par année (real, planned, projected, by client and currency), 3. Charges connues (typed by hand), 4. Résultats du simulateur (four options for a chosen year with the assumptions), 5. Objectifs perso (free text), 6. Questions à poser (editable list, six prefilled). A zip of CSV files can be downloaded. Also called "le dossier comptable" or "le dossier RDV".

## Sub-features

- `dossier-print`: button "Imprimer ou enregistrer en PDF" calls `window.print()`; the print stylesheet hides the dock, the Bascule sub-nav and the buttons, prints on white and breaks pages between parts.
- `dossier-zip`: button "Télécharger les CSV (zip)" downloads `dossier-comptable-<date>.zip` with `situation.csv`, `ca-par-annee.csv`, `charges.csv`, `depenses-pro.csv`, `simulateur.csv`, `simulateur-hypotheses.csv`, `questions.csv` (`depenses-pro.csv` lists pro purchases and the yearly cost of pro subscriptions, limited to the years shown in the dossier; subscription rows for years after the current year have Type "Abonnement (projection)"; semicolon separated, UTF-8 with BOM, opens in Excel FR).
- `dossier-situation`: part 1.
- `dossier-ca`: part 2, tables per year with the tags Réel, Prévu, Projeté. Planned and projected amounts in a foreign currency use the latest known rate, like the Calendrier; received amounts do not move. The CSV zip shows the same `ca-par-annee.csv` figures.
- `dossier-charges`: part 3, "Ajouter une charge" (year, label, amount), edit in place, delete. Below, a read-only list `role=list[name="Dépenses pro"]` with one `data-testid="pro-expense-year"` per year with pro expenses ("<year> · Dépenses pro : <total> (achats ..., abonnements ...)"; a line with subscriptions in a year after the current year reads "abonnements <amount> en projection" and gets `data-projection="true"`) and, when one is projected, the note "Abonnements des années après <année> : projection d'après les tarifs connus." Then the note "Calculé depuis l'onglet Dépenses." The "Total saisi" stays the manual total.
- `dossier-simulation`: part 4, select "Année du simulateur", four result blocks `data-testid="dossier-result-<option>"`, heading "Hypothèses retenues".
- `dossier-goals`: part 5, textarea "Objectifs perso".
- `dossier-questions`: part 6, "Ajouter une question", text "Question N" and answer "Réponse à la question N" per row, "Supprimer la question N".

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Dossier" (or "Bascule", then the sub-nav). Desktop: sidebar link "Dossier". Or `/bascule/dossier`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `dossier-situation`, `dossier-ca`, `dossier-simulation`: scenario `proofs/bascule-dossier.json`: goto `/bascule/dossier`, `expectVisible` `role=heading[name="Dossier pour le RDV comptable"]`, `expectVisible` `[data-testid="dossier-result-micro"]`, `aria`, `shot` (full page).
- `dossier-questions`: `expectVisible` `role=textbox[name="Question 1"]`; add one with `fill` on `role=textbox[name="Nouvelle question"]` then click `role=button[name="Ajouter une question"]`.
- `dossier-zip`: Playwright `waitForEvent("download")` around the click; before the click run `navigator.canShare = undefined` so the browser download path is used instead of the share sheet. Unzip and check the seven file names.
- `dossier-print`: not captured by the harness. Use `page.emulateMedia({ media: "print" })` in Playwright to inspect the print layout, or print to PDF by hand.
- Seeded version 1 migration: `e2e/bascule.spec.ts` writes `{"state": {...}, "version": 1}` under `finance-raven:v1` on a page, reloads, then checks Encaissements still shows the old entries.

## Gotchas

- The question, answer and goals fields are textareas: assert with `toHaveValue`, not text.
- On screen the print-only copies of those texts are hidden; they appear only with `media: "print"`.
- The simulator part needs the lazy engine: wait for `dossier-result-micro` before a capture.
- The "Ajouter une charge" button is disabled until label and amount are valid.
- In the Safari standalone app the zip goes through the share sheet ("Save to Files"); this is not covered by the harness.
