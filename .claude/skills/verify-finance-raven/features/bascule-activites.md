# bascule-activites

Third section (`/bascule/activites`): the registry of the activities you run or consider, each with a nature (BNC, BIC services, BIC vente, BIC location), a status (Déclarée, À déclarer, Idée), linked sources, invoice mentions, insurance and notes. It shows the cap that applies to each activity, a note about mixed activities, and a procedure hint when an activity is not declared. Also called "le registre des activités" or "les activités".

## Sub-features

- `activity-list`: rows `data-testid="activity-row"` with label, nature, status and cap.
- `activity-add`: "Ajouter une activité" opens the dialog "Activité": "Nom de l'activité", "Nature", "Statut", one checkbox per source (labelled with the source name), "Mentions sur la facture" (one per line), "Assurance", "Notes", "Enregistrer".
- `activity-edit`: "Modifier <label>".
- `activity-delete`: "Supprimer <label>" then "Confirmer la suppression de <label>".
- `activity-check`: an activity with linked sources and a status other than "Déclarée" adds the check "Une activité à déclarer" on the accueil.
- `activity-hint`: undeclared activities show the procedure hint.
- `activity-mentions`: suggested invoice mentions (franchise art. 293 B, client UE, client hors UE).

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Bascule", then sub-nav link "Activités". Desktop: sidebar link "Activités". Or `/bascule/activites`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded (three activities: "Développement web", "Formation", "Location de matériel").

- `activity-list`: scenario `proofs/bascule-activites.json`: goto `/bascule/activites`, `expectVisible` `[data-testid="activity-row"]`, `aria`, `shot`.
- `activity-add`: click `role=button[name="Ajouter une activité"]`, fill `role=textbox[name="Nom de l'activité"]`, click `role=button[name="Enregistrer"]`, `expectText` the new label.
- `activity-check`: Playwright flow in `e2e/bascule.spec.ts`: status "À déclarer" plus a source checkbox, then Accueil shows "Une activité à déclarer".

## Gotchas

- The demo loads no undeclared activity that has a source on purpose: the accueil shows no new check until you add one.
- The status select options are in French ("À déclarer"); use `selectOption({ label })`.
- Deleting a source (Réglages) removes its id from every activity, so check links after such a change.
- Deletion asks for a second click.
