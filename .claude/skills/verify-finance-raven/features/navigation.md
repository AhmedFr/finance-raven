# navigation

How to move between pages. On a screen of 1024 px or more a sidebar lists every page; below that a dock of four tabs and a "Plus" button opens a sheet with every page. Only one of the two is in the DOM at a time. Also called "le menu", "la barre du bas", "le dock", "la sidebar", "la feuille Plus".

## Sub-features

- `nav-sidebar` (desktop, >= 1024 px): `nav[aria-label="Navigation principale"]` with the app name and one group per section (Vue d'ensemble, Pro, Perso, Caisses, Patrimoine, Impôts, Données). Links carry `aria-current="page"` on the current page. Sticky, scrolls if needed.
- `nav-dock` (mobile, < 1024 px): `nav[aria-label="Navigation principale"]` with four links "Accueil", "Pro" (to `/encaissements`), "Perso" (to `/budget`), "Caisses" and the button "Plus" (`aria-haspopup="dialog"`). A tab is `aria-current="page"` on its own page, `aria-current="true"` when only its section is active; "Plus" is highlighted when the current page belongs to none of the four sections.
- `nav-sheet`: button "Plus" opens the dialog "Toutes les pages" holding `nav[aria-label="Toutes les pages"]` with every section and page. Escape closes it and focus returns to "Plus"; a click on a link navigates and closes it.

## Pages by section

- Vue d'ensemble: Accueil `/`, Échéances `/echeances`.
- Pro: Encaissements `/encaissements`, Bascule `/bascule/calendrier`, Simulateur `/bascule/simulateur`, Activités `/bascule/activites`, Dossier `/bascule/dossier`.
- Perso: Dépenses `/depenses`, Budget `/budget`, Catégories `/budget/categories`, Dettes `/budget/dettes`.
- Caisses: Caisses `/caisses`, Règle de répartition `/caisses/regle`.
- Patrimoine: Patrimoine `/patrimoine`, Biens `/patrimoine/biens`.
- Impôts: Impôts `/impots`.
- Données: Comptes `/donnees/comptes`, Importer un relevé `/donnees/import`, Transactions `/donnees/transactions`, Réglages `/reglages`.

## How to get to it (user POV)

- Always on screen once onboarded. The landing and onboarding screens have no navigation.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded (or any onboarded state).

- Proof CLI, mobile (390x844): `{ "click": "role=button[name=\"Plus\"]" }` then `{ "click": "role=dialog[name=\"Toutes les pages\"] >> role=link[name=\"Réglages\"]" }`. Dock tabs are plain `role=link[name="Accueil"]`, `"Pro"`, `"Perso"`, `"Caisses"`.
- Playwright: `goToPage(page, "Réglages")` from `e2e/support/nav.ts` (copy in `e2e-instance/helpers/nav.ts`) clicks the visible link of `nav[aria-label="Navigation principale"]` (sidebar or dock tab), otherwise opens "Plus" and clicks the link in the dialog. `expectNavReady`, `openSheet`, `mainNav`, `sheet` are exported too.
- Specs: `e2e/navigation.mobile.spec.ts` (mobile project, 360 px: dock, sheet, every page in two taps, Escape), `e2e/navigation.desktop.spec.ts` (desktop project, 1280x800: every sidebar link navigates and gets `aria-current="page"`), `e2e/layout.spec.ts` (webkit: four links and "Plus" at 44 px, no truncated label, no overflow of the new screens at 360 px).
- Page list shared by the specs: `e2e/support/navigation.pages.ts`; every page of the sidebar, Budget pages included, is covered by the navigation specs.

## Gotchas

- The sheet link names are exact: "Patrimoine" is both a section and a page, only the page is a link. Use `exact: true` or the dialog scope.
- After a click in the sheet, wait for the dialog to be hidden before looking for links of the new page: both can hold a link with the same name for a moment ("Comptes", "Importer un relevé").
- Do not look for the old six-link dock (Entrées, Dépenses, Impôts, Bascule, Réglages): it no longer exists.
- The Playwright project `desktop` only runs `navigation.desktop.spec.ts`; `mobile` ignores `layout.spec.ts` and the desktop spec; `mobile-webkit` only runs `layout.spec.ts`.
