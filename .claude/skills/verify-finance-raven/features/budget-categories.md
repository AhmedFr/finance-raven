# budget-categories

Categories and categorisation rules at `/budget/categories`. Categories are shared by Dépenses (purchases, subscriptions) and the bank transactions. Also called "les catégories", "les règles", "les objectifs".

## Sub-features

- `categories-total-target`: field "Objectif total du mois (€)": empty means the sum of the category targets; commits on blur or Enter.
- `categories-list`: groups "Perso" and "Pro" (sections with an aria-label), rows `data-testid="category-row"` with the label, "Objectif 300,00 €" or "Sans objectif", button "Modifier <label>". Button "Ajouter une catégorie". Archived categories sit in the collapsed `details` "Catégories archivées".
- `categories-drawer`: dialog "Nouvelle catégorie" or "Catégorie" with "Nom", "Usage" (Perso, Pro), "Objectif mensuel (€)", "Enregistrer". In edit mode: "Archiver" or "Réactiver", select "Fusionner dans" with the button "Fusionner" (then "Confirmer la fusion"), "Supprimer" only for an unused category (then "Confirmer la suppression"). A merge moves everything to the target category and removes the source.
- `rules-list`: heading "Règles", rows `data-testid="rule-row"` ("« MATCH » vers <catégorie>", account and sign when set), buttons "Monter", "Descendre", "Modifier la règle <match>", "Supprimer la règle <match>".
- `rules-drawer`: button "Ajouter une règle", dialog "Règle" with "Le libellé contient", "Catégorie", "Compte" (Tous les comptes), "Sens" (Tous, Dépenses, Entrées), "Enregistrer".
- `rules-apply`: card `data-testid="apply-preview"`: "<n> transactions non classées seront classées" or "Aucune transaction à classer avec tes règles", button "Appliquer les règles", toast "<n> transactions classées".

## How to get to it (user POV)

- Sub-nav "Catégories" of the Budget screens, Réglages card "Budget" link "Catégories et règles", Dépenses link "Gérer les catégories", or `/budget/categories`.

## Driving it with proof CLI and Playwright

Preconditions: backup of `fixtures/releves/base-backup.json` (or demo data) loaded.

- Set a target: click `role=button[name="Modifier Courses"]`, fill `role=dialog >> role=textbox[name="Objectif mensuel (€)"]`, click `role=dialog >> role=button[name="Enregistrer"]`. Playwright version in `e2e/support/budget.rules.ts` (`setCategoryTarget`).
- Rules: create them from the queue or from a transaction sheet (see `budget-mois.md`, `donnees-transactions.md`), then `expectVisible` `[data-testid="rule-row"]`.
- Scope fields to `role=dialog`: "Nom", "Usage" and "Montant" exist in several drawers.

## Gotchas

- The nine former Dépenses categories keep their ids (`logiciels-services`, `materiel`, `telephone-internet`, `formation`, `transport`, `maison`, `loisirs`, `sante`, `autre`); `courses`, `restaurants` and `frais-bancaires` are new defaults.
- A category used by a purchase, a subscription, a rule or a transaction cannot be deleted: archive or merge it.
- An archived category stays on existing items but is not offered in selects and chips; its rules are ignored.
- The demo data carries targets on Courses, Restaurants, Loisirs, Maison.
