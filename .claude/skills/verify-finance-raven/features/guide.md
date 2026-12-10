# guide

Help for someone who knows nothing about the app: the checklist "Bien démarrer" on the dashboard, a guided tour of the navigation, the Guide menu and a one line explanation under the title of each main page. Also called "le tour", "la visite guidée", "l'onboarding", "la liste de démarrage".

## Sub-features

- `guide-checklist`: card `data-testid="start-checklist"` (region named "Bien démarrer", heading, `data-tour="start-checklist"`) on the dashboard under the header, before the install hint. Progress text "N sur M" (M is 5 locally, 6 on an instance where the step "notifications" exists) with a `role="progressbar"` named "Progression". One `li` per step, `data-testid="checklist-step-<id>"` and `data-state="todo|done|skipped"`; ids `start`, `accounts`, `caisses`, `budget`, `subscriptions`, `notifications`. A todo row has a link to the right page and "Passer"; a skipped row has "Reprendre". "Masquer" hides the card. Completion is read from the real data (an entry, an account with a statement, caisses with a split rule, a budget target, a subscription, notifications enabled).
- `guide-offer`: card `data-testid="tour-offer"` above the checklist while the tour is unseen: "Faire le tour" starts it (and the offer never comes back), "Plus tard" hides it for good.
- `guide-tour`: dialog `data-testid="tour-dialog"` (`role="dialog"`, aria-modal, name = step title) with the counter "Étape i sur N" (`aria-live`), "Précédent", "Suivant" ("Terminer" on the last step) and "Fermer la visite". 8 steps on desktop (>= 1024 px), 9 on mobile (adds "Plus"). A full viewport spotlight (`aria-hidden`) dims the page around the anchor. Anchors: desktop `[data-tour="nav-group-<section>"]` (the sidebar is expanded and the group opened), `nav-guide`; mobile `dock-<section>`, `dock-more`, and `sheet-group-patrimoine|donnees|application` (the "Toutes les pages" sheet opens for the last three steps).
- `guide-menu`: the sidebar footer and sheet "Guide" button open the drawer titled "Guide" with two rows: "Faire le tour" and "Bien démarrer" (shows the checklist and goes to `/`).
- `guide-settings`: Réglages card "Guide" (region, first card), buttons "Faire le tour", "Afficher « Bien démarrer »", "Réafficher les explications des pages".
- `guide-intro`: `data-testid="page-intro"` under the h1 of every main page, with the button "Masquer l'explication"; hidden per page.

## State

Slice `guide` in `finance-raven:v1` (store version 8): `{ skippedSteps, checklistHidden, tour: "unseen" | "later" | "done", hiddenIntros }`. Backup version 9 carries it (older files keep the device's progress). It is not journaled. On an instance it is part of the synced state document (`/api/state`, `data.guide`). `resetAll` resets it; the demo and onboarding keep it.

## How to get to it (user POV)

- Right after onboarding or the demo, on the dashboard. Later: sidebar or sheet "Guide", or Réglages card "Guide".

## Driving it with proof CLI and Playwright

- Fresh profile (not the demo, so steps start todo): `/bienvenue`, radio "BNC libéral", "Continuer", date, "Continuer", "Ajouter une source", name, "Terminer". Helper `onboardFresh` in `e2e/support/guide.ts`.
- Proof: `~/.claude/bin/proof run proofs/onboarding.json --strict --viewport 390x844 --base-url http://localhost:4180` (offer and checklist, the nine steps with shots at 1, 2 (dock) and 7 (sheet), skip a step, Réglages card Guide). Scope every button to `[data-testid="tour-dialog"]` or `tour-offer`.
- Specs: `e2e/onboarding.spec.ts` (mobile: offer, tour 9 steps and reload, arrows, Précédent, Escape with focus return, restart from the Guide menu, skip and resume, a subscription completes its step, Masquer and reopen, Réglages card, page intro dismissed and restored), `e2e/onboarding.desktop.spec.ts` (desktop: 8 steps with expanded group per anchor, collapsed sidebar expanded by the tour, ArrowRight, Escape, Tab trap, Guide menu, checklist), `e2e-instance/onboarding.spec.ts` (tour on desktop and mobile, notifications step, two completed steps persisted in the server document after a reload; the database is shared so assertions are relative). Helpers: `e2e/support/guide.ts` (`tourDialog`, `runTour`, `checklist`, `checklistStep`, `openGuideMenu`, `addSubscription`), `guide.checklist.ts`, `guide.constants.ts`.
- Captures: `ONBOARDING_SHOTS_DIR=<dir> pnpm exec playwright test e2e/onboarding.captures.spec.ts --project=desktop` writes `checklist-390-light`, `tour-390-light-step2`, `tour-390-light-sheet`, `checklist-360-{light,dark}`, `tour-360-dark-step3`, `intro-360-light`, `dashboard-1280-light`, `tour-1280-{light,dark}-step3`, `guide-menu-1280-light`, `reglages-guide-1280-light` (fresh profile, clock fixed, reduced motion). Skipped when the variable is unset.

## Gotchas

- Two "Plus tard" buttons can exist on the dashboard (InstallHint and the tour offer): scope to `tour-offer` or exclude it (`e2e/screenshots.spec.ts` does).
- "Masquer" (checklist) and "Masquer l'explication" (intro) share a prefix: use `exact: true`.
- The tour listens to the keyboard on `window` in the capture phase and stops propagation: Escape closes only the tour (not an open sheet), ArrowRight and ArrowLeft move steps, Tab is trapped in the dialog. Press keys with `page.keyboard`, with no element focus needed.
- Starting the tour hides the offer at once, so focus cannot return to it: test focus return by starting from the Réglages button.
- Sheet steps open the "Toutes les pages" sheet by themselves: both it and the tour are `role=dialog`; always address the tour by `tour-dialog`.
- The mobile tour needs the clock only for the dashboard figures; the guide does not depend on today.
- On an instance the guide state is shared by every spec of a run: reopen the checklist through the Guide menu and compare relative values.
