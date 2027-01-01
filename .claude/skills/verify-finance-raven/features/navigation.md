# navigation

How to move between pages. On a screen of 1024 px or more a sidebar (shadcn style: header, collapsible groups, icons, counts, footer, icon mode) lists every page; below that a dock of four tabs and a "Plus" button opens a sheet with every page. Only one of the two is in the DOM at a time. Also called "le menu", "la barre du bas", "le dock", "la sidebar", "la feuille Plus".

## Sub-features

- `nav-sidebar` (desktop, >= 1024 px): root `nav[aria-label="Navigation principale"]` with `data-tour="sidebar"` and `data-collapsed="true|false"` (the dock has no `data-collapsed`, which is how the helpers tell them apart).
  - Header: "finance-raven" and the mode line ("Local" + "Sur cet appareil", or "Instance" + the sync label). Trigger button "Replier la navigation" / "Déplier la navigation" (`aria-expanded`). Cmd or Ctrl+B does the same. A rail on the right edge (button with the same name, `tabindex=-1`) toggles too.
  - Groups: wrapper `data-tour="nav-group-<sectionId>"`, label is a button named like the section ("Vue d'ensemble", "Pro", "Perso", "Caisses", "Patrimoine", "Impôts", "Données"), `aria-expanded`; the group of the current page has `aria-disabled="true"` and stays open. Closed group: its list is not rendered. The list is `ul` named by the label.
  - Items: `li > a` with an icon, `aria-current="page"` on the current page, `data-active-trail` on a parent whose child is the page. Items with children have a button "Sous-pages de <label>" (`aria-expanded`, `aria-disabled` on the active one); closed: the sub list is not rendered. By default the children show only on the active item.
  - Badges (sibling `span`, linked by `aria-describedby`, never part of the link name): "N en retard" on Échéances (overdue deadlines, red), "N à classer" on Budget (transactions to classify), "N à répartir" on Caisses (receipts to distribute), "N à faire" on Contrôle (control points to do). Zero is hidden, above 99 shows "99+".
  - Footer: links "Réglages" and "Notifications", button "Guide" (`data-tour="nav-guide"`, opens the Guide menu, see `guide.md`), in instance mode the account e-mail and "Se déconnecter".
  - Collapsed (48 px): icons only, labels kept as visually hidden text (names unchanged), no group labels and no children, badges become dots, `role="tooltip"` with the label on hover and focus.
  - Preferences: localStorage key `finance-raven:sidebar` (collapsed, closed groups, open items).
- `nav-dock` (mobile, < 1024 px): `nav[aria-label="Navigation principale"]` with four links "Accueil", "Pro" (to `/encaissements`), "Perso" (to `/budget`), "Caisses" and the button "Plus" (`aria-haspopup="dialog"`). Tabs carry `data-tour="dock-<sectionId>"`, Plus `data-tour="dock-more"`; a 6 px dot marks a section with counts. A tab is `aria-current="page"` on its own page, `aria-current="true"` when only its section is active; "Plus" is highlighted when the current page belongs to none of the four sections.
- `nav-sheet`: button "Plus" opens the dialog "Toutes les pages" holding `nav[aria-label="Toutes les pages"]`: one group per section (`data-tour="sheet-group-<sectionId>"`), children under their parent, badges, then the group "Application" (`data-tour="sheet-group-application"`) with "Réglages", "Notifications" and the button "Guide" (closes the sheet, then opens the Guide menu drawer). Escape closes it and focus returns to "Plus"; a click on a link navigates and closes it.

## Pages by section

- Vue d'ensemble: Accueil `/`, Échéances `/echeances`, Plan de l'année `/plan`.
- Pro: Encaissements `/encaissements`, Bascule `/bascule/calendrier` with children Calendrier `/bascule/calendrier`, Simulateur `/bascule/simulateur`, Activités `/bascule/activites`, Dossier `/bascule/dossier`; Contrôle `/controle` with children Déclarations `/controle/declarations`, Journal `/controle/journal`.
- Perso: Dépenses `/depenses`, Budget `/budget` with children Catégories `/budget/categories`, Dettes `/budget/dettes`.
- Caisses: Caisses `/caisses` with child Règle de répartition `/caisses/regle`.
- Patrimoine: Patrimoine `/patrimoine` with child Biens `/patrimoine/biens`.
- Impôts: Impôts `/impots`.
- Données: Comptes `/donnees/comptes`, Importer un relevé `/donnees/import`, Transactions `/donnees/transactions`.
- Footer (desktop) and "Application" group (mobile sheet): Réglages `/reglages`, Notifications `/reglages/notifications`, Guide (button).

## How to get to it (user POV)

- Always on screen once onboarded. The landing and onboarding screens have no navigation.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded (or any onboarded state).

- Proof CLI, desktop (1280x800): scope to the nav, `role=navigation[name="Navigation principale"] >> role=link[name="Simulateur"s]`; collapse with `role=button[name="Replier la navigation"s]`. See `proofs/sidebar.json`. Mobile (390x844): `{ "click": "role=button[name=\"Plus\"]" }` then `{ "click": "role=dialog[name=\"Toutes les pages\"] >> role=link[name=\"Réglages\"]" }`. Dock tabs are plain `role=link[name="Accueil"]`, `"Pro"`, `"Perso"`, `"Caisses"`.
- Playwright: `goToPage(page, name)` from `e2e/support/nav.ts` (copy in `e2e-instance/helpers/nav.ts`, keep both identical) works in every layout. Desktop: it expands the sidebar first when it is collapsed (children are not rendered in icon mode), then opens any closed group or "Sous-pages de ..." toggle until the link shows, then clicks it. Mobile: the dock link when there is one, otherwise "Plus" then the link in the dialog. Always role link plus exact name: "Caisses", "Patrimoine" and "Impôts" are both a group button and a link. Also exported: `mainNav`, `sidebar`, `sheet`, `expectNavReady`, `openSheet`, `expandSidebar`, `collapseSidebar`, `isCollapsed`, `sidebarTrigger`.
- Specs: `e2e/navigation.desktop.spec.ts` (desktop project, at 1280x800 and 1024x768: every page reachable with `aria-current`, header, groups, children, badges, collapse, tooltip, reload persistence, shortcut, rail, footer, keyboard focus), `e2e/navigation.mobile.spec.ts` (mobile project, 360 px: dock, sheet with the Application group, every page in two taps, Escape), `e2e/layout.spec.ts` (webkit: four links and "Plus" at 44 px, no truncated label, no overflow of the new screens at 360 px).
- Captures: `SIDEBAR_SHOTS_DIR=<dir> pnpm exec playwright test e2e/sidebar.captures.spec.ts --project=desktop` writes `sidebar-after-1280-{light,dark}.png`, `...-bascule`, `...-collapsed`, `sidebar-after-1024-light.png`, `dock-360-{light,dark}.png`, `sheet-360-{light,dark}.png` with the clock fixed on 2026-12-15 and the demo data. Skipped when the variable is unset.
- Page list shared by the specs: `e2e/support/navigation.pages.ts` (`parent` for children, `footer` for Réglages and Notifications); every page of the sidebar is covered by the navigation specs.

## Gotchas

- The sheet link names are exact: "Patrimoine" is both a section and a page, only the page is a link. Use `exact: true` or the dialog scope.
- On desktop a section label is a button, so `getByRole("link", { name: "Caisses", exact: true })` is the page and `getByRole("button", { name: "Caisses", exact: true })` the group.
- `getByRole("list", { name: "Patrimoine" })` can match both the group list and the sub list of the item; prefer the links.
- Badge counts depend on today and on the data: fix the clock before asserting numbers. The specs only check the text format.
- After a click in the sheet, wait for the dialog to be hidden before looking for links of the new page: both can hold a link with the same name for a moment ("Comptes", "Importer un relevé").
- The tour highlights the anchors `data-tour` of the sidebar groups, the dock tabs and the sheet groups: keep them when changing the navigation (see `guide.md`).
- Do not look for the old six-link dock (Entrées, Dépenses, Impôts, Bascule, Réglages): it no longer exists.
- The Playwright project `desktop` runs `navigation.desktop.spec.ts` and `sidebar.captures.spec.ts`; `mobile` ignores `layout.spec.ts`, the desktop spec and the captures; `mobile-webkit` only runs `layout.spec.ts`.
