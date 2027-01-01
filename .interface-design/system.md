# finance-raven: interface system

Decisions taken while redesigning the navigation (feat/sidebar). Read before touching a screen; add a pattern when it is used twice.

## Direction

- Who: a French micro-entrepreneur checking money between two client jobs, often on the phone, sometimes at a desk with the bank statement open. Knows little about accounting, needs to know where things are and what is waiting.
- Feel: a quiet ledger. White paper and warm gray, black ink, one lime highlighter stroke for "here" and "this matters". Ramp-like restraint: structure through spacing, weight and tone, not boxes.
- Signature: the lime highlighter. Used as the big "À garder" hero on the dashboard and, in the navigation, only as a 3x14 px marker on the current page. Figures (counts, amounts) in IBM Plex Mono, tabular.

## Tokens (src/styles/tokens.css)

- Surfaces: `--bg` (canvas, also the sidebar), `--surface`, `--surface-2` (warm gray #F4F2F0), `--chip`.
- Ink: `--ink`, `--ink-2` (60 %), `--ink-3` (meta), `--line` (10 %), `--line-soft` (6 %).
- Accent: `--lime` only; `--lime-ink` on lime.
- Status: `--good`, `--warn`, `--crit` with `-soft` fills.
- Navigation states: `--nav-hover` (ink 4 %, white 5 % dark), `--nav-active` (ink 6 %, white 8 % dark).
- Widths: `--sidebar-w-full` 256 px, `--sidebar-w-icon` 48 px, `--sidebar-w` follows `html[data-sidebar]` from 1024 px (Toast and floating buttons read it).
- Fonts: Geist for text, IBM Plex Mono for figures and the "fr" mark.

## Depth and spacing

- Depth: tonal shifts and hairlines (`--line`, `--line-soft`). No black borders, no drop shadow in navigation. Shadows only for floating things (dock, sheet, toast): `--shadow-float`.
- Base unit 4 px; navigation uses 8 px paddings, 12 px between groups, 32 px rows.
- Radius: `--radius-btn` 8 px for rows and buttons, 6 px for small marks and tooltips, 9 px pill for badges.

## Navigation patterns

### Sidebar (desktop, >= 1024 px), shadcn anatomy

- Container: sticky, 100dvh, own scroll in the content part only, background `--bg`, `border-right: 1px solid var(--line)`. 256 px expanded, 48 px in icon mode, width transition 180 ms cubic-bezier(0.23, 1, 0.32, 1), none under reduced motion.
- Header: 56 px, 12 px padding. Mark 24 px lime square radius 6 with "fr" mono 11/600, name 14/600, mode line 12/400 `--ink-3` ("Local · Sur cet appareil" or "Instance" + 6 px sync dot + label). Trigger 28 px ghost button at the right.
- Group label: 28 px, 11/500 uppercase, tracking 0.06em, `--ink-3`, button with chevron (rotates -90deg closed). The group of the current page is forced open, `aria-disabled`, chevron hidden. Open state persisted in `localStorage["finance-raven:sidebar"]`.
- Menu item: 32 px, 8 px padding, 8 px gap, icon 16 px stroke 1.75 `--ink-3`, label 14/400 `--ink-2`. Hover `--nav-hover` + ink. Current: `--nav-active`, 500, ink, lime marker 3x14 px radius 2 at left 0. Parent of the current child: 500 ink, no fill, no marker (active trail).
- Sub menu: 16 px indent, hairline `--line` on the left, 28 px rows 13 px. Opens on its parent's route or by the "Sous-pages de X" toggle (persisted).
- Badge: mono 11/500 tabular, 18 px high, pill, `--chip` / ink; overdue uses `--crit-soft` / `--crit`. Sibling of the link, linked by `aria-describedby`, hidden at 0, "99+" above 99. Icon mode: 6 px dot on the icon.
- Footer: hairline `--line-soft` on top, Réglages, Notifications, Guide; instance mode adds a 40 px account row (24 px chip avatar, e-mail 13/400, logout icon button).
- Icon mode: icons only, labels kept as visually hidden text (accessible names never change), tooltip on hover (300 ms) and focus (immediate): `--dark` / `--on-dark` 12/500, 4x8 padding, radius 6, opacity fade 125 ms. Cmd/Ctrl+B and an 8 px rail on the right edge toggle it.

### Mobile (< 1024 px)

- Floating dark dock: four section tabs + "Plus", 44 px targets. A 6 px lime dot on a tab when its section has a count.
- "Toutes les pages" sheet: same IA as the sidebar in 44 px rows (icon 18 px, label, badge), children indented under their parent with a hairline, an "Application" group last (Réglages, Notifications, Guide). Hover styles only under `(hover: hover)`.

### Tour anchors

Stable `data-tour` attributes: `sidebar`, `nav-group-<section>`, `nav-guide`, `dock-<section>`, `dock-more`, `sheet-group-<section>`, `sheet-group-application`.

## Data patterns

### Month table or month blocks

- For twelve months with many columns, render one of two components with `useMediaQuery(DESKTOP_NAV_QUERY)`, never a squeezed table (`src/features/plan`).
- Desktop: a real `table`, months as row headers, figures in mono tabular right aligned, sticky first column on `--bg`, hairlines `--line-soft`, totals in `tfoot`. Horizontal scroll only inside a focusable `role="region"` with a name.
- Mobile: one `details` per month, 52 px summary (chevron, month, state tag, what remains), the current month open, `dl` rows of 14 px below.
- State tag: "Réel" plain `--ink-3`, "En cours" lime highlighter, "Estimé" dashed `--tag-dash` outline.

## Onboarding patterns

### "Bien démarrer" checklist (dashboard)

- Card on `--surface` like the other dashboard cards, placed under the screen header (after the tour offer, before the install hint). Hidden with "Masquer", reopened from Guide or Réglages.
- Focal element: the progress. "2 sur 6" in IBM Plex Mono 22/500 tabular, then a 4 px lime bar on a `--chip` track (radius 2, width transition 240 ms, none under reduced motion), `role="progressbar"`.
- Rows: 44 px minimum, hairline `--line-soft` between rows. 18 px status circle: todo hairline, skipped hairline muted, done lime with a check. Title 15/500 ink (done and skipped in `--ink-3`), detail 13/400 `--ink-2` on todo rows only, then the action link and a ghost "Passer" ("Reprendre" once skipped), both described by the row title.
- Completion is computed from the real data (`src/domain/guide/checklist.ts`), never ticked by hand; only skipping is stored.

### Tour offer

- Inline card, never a modal: title "Nouveau ici ? Fais le tour de l'app", one line of text, primary lime "Faire le tour" and ghost "Plus tard". Shown once (`guide.tour === "unseen"`).

### Guided tour

- Scrim `--scrim` (ink 55 % light, black 65 % dark) with a hole around the anchor (6 px padding, radius `--radius-btn`); no anchor means full scrim and a centred dialog.
- Step dialog: `--surface`, radius `--radius-tile`, `--shadow-float`, 20 px padding, width min(360 px, 100vw - 32 px). Counter mono 11/500 `--ink-3` ("Étape 3 sur 8", aria-live), title 16/600, body 14/400 line-height 1.5 `--ink-2` max 320 px, footer right aligned: ghost "Précédent", lime "Suivant" / "Terminer". Close 32 px round ghost (44 px hit area on touch).
- Placement: desktop right of the sidebar anchor (+16 px), mobile above a dock anchor or below a top anchor, clamped to the viewport. Enter 160 ms opacity + 4 px rise, none under reduced motion. Dialog and hole stay hidden until the anchor is measured (no stale frame).
- Keyboard in the window capture phase: Escape, ArrowLeft, ArrowRight, Tab trap; arrows ignored in text fields. Sidebar prefs are restored after the tour.

### Page intro

- One line under the page title, no card, no border: 16 px `Info` icon `--ink-3`, text 14/400 `--ink-2` max 70ch, 28 px ghost close "Masquer l'explication". Hidden ids stored in `guide.hiddenIntros`; "Réafficher les explications des pages" in Réglages brings them back.
