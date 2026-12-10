# onboarding

The three-step setup at `/bienvenue`: choose the activity (BNC libéral, BIC services, BIC vente), the creation date and the URSSAF frequency, then the income sources ("clients"). A shortcut loads invented demo data, and another imports a JSON backup. Also called "la configuration" or "le setup".

## Sub-features

- `onboarding-activity`: pick the activity with a radio.
- `onboarding-profile`: creation date and declaration frequency.
- `onboarding-sources`: add sources, then "Terminer".
- `onboarding-demo`: "Essayer avec des données de démo" seeds everything and lands on the accueil.
- `onboarding-import`: "J'ai une sauvegarde" imports a backup file.

## How to get to it (user POV)

- "Commencer" on the landing, or `/bienvenue` directly.

## Driving it with proof CLI and Playwright

Preconditions: empty browser context.

- `onboarding-demo`: `{ "goto": "/bienvenue" }`, `{ "click": "role=button[name=\"Essayer avec des données de démo\"]" }`, `{ "expectVisible": "text=À garder sur ton compte" }`.
- Full flow: `e2e/smoke.spec.ts` ("setup, add an entry, data survives a reload") clicks "Continuer" twice, fills "Date de création" and "Nom de la source 1", then "Terminer".

## After /bienvenue

The dashboard offers the tour ("Faire le tour" / "Plus tard") and the checklist "Bien démarrer" (see `guide.md`). With the demo the steps "Importer une sauvegarde ou essayer la démo" and "Saisir tes abonnements" start done; a profile filled by hand starts with every step to do (`e2e/onboarding.spec.ts` uses it). Onboarding itself has no page intro.

## Gotchas

- The demo button replaces any stored data of the browser context.
- The creation date drives the prorated micro cap and the first URSSAF period; use a date in the current year to see the "année de création" behaviour.
