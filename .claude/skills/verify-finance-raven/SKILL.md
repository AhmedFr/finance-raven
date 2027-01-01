---
name: verify-finance-raven
description: Launch finance-raven (a local-first PWA for French micro-entrepreneurs, React and Vite, data in localStorage and IndexedDB), drive it in a browser as a user and prove a feature works. Use before and after changing any screen (landing, onboarding, navigation, accueil, echeances, plan de l'année, patrimoine, encaissements, depenses, impots, reglages, bascule) and when the user names a part of the UI.
---

# Verify finance-raven

The public app has no server and no account. State lives in the browser `localStorage` under the key `finance-raven:v1`, and bank statements (accounts, transactions) in the IndexedDB database `finance-raven-releves` (not in `localStorage`), so every browser context starts empty and a feature run needs seed data. The fast seed is the demo button on `/bienvenue`. The same build also runs as a self-hosted instance (Node server, Postgres, owner account): see "Instance mode" below and `features/instance.md`.

Read `features/README.md` first: it lists every feature, the stable handles and the proof rules.

## Launch

Build and serve the production bundle (the service worker and lazy chunks only behave like production there):

```bash
pnpm build && pnpm preview --port 4180 --strictPort
```

Pick a free port yourself (`lsof -nP -iTCP:4180 -sTCP:LISTEN` must print nothing). Do not use 4173 for a manual run: `playwright.config.ts` (`E2E_PORT` changes it) starts its own server there with `reuseExistingServer` enabled locally, so a server of yours left on 4173 would be reused silently by `pnpm e2e` and could serve a stale build.

The app is usable when `curl -s http://localhost:4180/ | grep -c finance-raven` prints at least 1 and `/bienvenue` renders the heading "Bienvenue" in a browser. From an empty browser there is nothing to migrate: the store starts at version 8 and a persisted version 1 or 2 state is migrated on load (see `features/bascule-dossier.md` for the seeding recipe used by `e2e/bascule.spec.ts`).

Run it in the background and keep its process id: `pnpm preview ... & echo $! > .proof/preview.pid` (create `.proof/` first, it is git-ignored).

## Doctor

Read-only, answers "is this instance worth driving?":

```bash
PORT=4180
lsof -nP -iTCP:$PORT -sTCP:LISTEN
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:$PORT/bienvenue
curl -s http://localhost:$PORT/ | grep -o "<title>[^<]*</title>"
ls -la dist/index.html
```

Worth driving when the port is owned by the process you started (compare with `.proof/preview.pid`), the status is 200 and `dist/index.html` is newer than your last source change. If the build is older than the change, rebuild: the preview serves `dist/`, not the sources.

## Drive

Two harnesses, both stable-handle based (ARIA role and name, `data-testid`, route paths, never coordinates):

- `~/.claude/bin/proof run proofs/<scenario>.json --strict --base-url http://localhost:4180` for a reviewable proof (screenshots, ARIA snapshots, video, report). Scenarios live in `proofs/`: `depenses.json`, `bascule-calendrier.json`, `bascule-simulateur.json`, `bascule-activites.json`, `bascule-dossier.json`, `releves.json` (backup v4 landing import, four statements, reconciliation; needs the fixtures in `fixtures/releves/`), `caisses.json` (envelopes, split rule, proposal sheet after the receipt and the URSSAF payment; same seed as `releves.json`), `budget.json` (two November statements, queue and rule, categories, a debt, Accueil and Réglages cards; needs `fixtures/releves/`), `patrimoine.json` (same seed as `caisses.json`, then the dashboard tiles, the "Plus" sheet, `/patrimoine`, adding a bien and `/echeances`), `controle.json` (Contrôle checklist, livre des recettes, a declaration with a reference, journal; same seed as `releves.json`), `sidebar.json` (desktop 1280x800: demo data, Bascule then Simulateur in the sidebar, collapse and expand with the trigger, Réglages from the footer), `onboarding.json` (390x844: fresh onboarding through `/bienvenue`, the tour offer and the checklist, the nine tour steps, skip a step, Réglages card Guide; see `features/guide.md`), plus `instance.json` (instance mode, see below). The bascule and depenses scenarios each start at `/bienvenue`, click "Essayer avec des données de démo", then drives its section.
- Playwright for anything the proof CLI cannot do: `pnpm exec playwright test e2e/bascule.spec.ts --project=mobile` (it starts or reuses the server on 4173), dark mode, seeding a persisted state, downloads.
- Budget specs: `pnpm exec playwright test e2e/budget.spec.ts --project=mobile` (clock fixed to 2026-12-15), `BUDGET_SHOTS_DIR=<dir> pnpm exec playwright test e2e/budget.captures.spec.ts --project=mobile` for the 360 px light and dark captures, and `e2e-instance/budget.spec.ts` on an instance. Budget figures depend on today, so always fix the clock.
- Instance specs: `INSTANCE_URL=http://localhost:<port> pnpm e2e:instance` (`playwright.instance.config.ts`, specs in `e2e-instance/`), see "Instance mode".

Dark mode: the design follows `prefers-color-scheme`. The proof CLI cannot emulate it, so dark captures go through Playwright `page.emulateMedia({ colorScheme: "dark" })` (see `e2e/screenshots.spec.ts`, which writes to `SHOTS_DIR`, default `docs/screenshots`, when `SCREENSHOTS=1`, and `e2e/patrimoine.captures.spec.ts`, which writes to `PATRIMOINE_SHOTS_DIR`).

Mobile first: use `--viewport 390x844` for proofs and check 360 px for overflow. Below 1024 px the navigation is a dock of four tabs plus a "Plus" button: click it, then the link in `role=dialog[name="Toutes les pages"]`, to reach any other page (see `features/navigation.md`). From 1024 px a sidebar (collapsible groups, children, counts, icon mode, footer with Réglages, Notifications and Guide) lists every page: `proofs/sidebar.json` drives it at 1280x800 and `e2e/navigation.desktop.spec.ts` covers it in the `desktop` Playwright project.

## Instance mode

The instance serves the built web app and the API on one origin. Launch it with docker compose under its own project name and a free port:

```bash
lsof -nP -iTCP:8090 -sTCP:LISTEN
APP_PORT=8090 PUBLIC_URL=http://localhost:8090 docker compose -p fr-proof up -d --build --wait
```

Never use ports 4173 or 4180 (they belong to the preview servers). Use `localhost`, not a LAN address: passkeys need `localhost` or https, and `PUBLIC_URL` must equal the URL the browser uses (it feeds the CSRF origin check and the WebAuthn origin).

Doctor:

```bash
curl -s localhost:8090/api/health
curl -s localhost:8090/api/instance
```

Health prints `{"ok":true,"db":"up"}`. `/api/instance` prints `"setupRequired":true` on a fresh volume (the setup screen shows), `false` once the owner exists (the login screen shows).

Seed: there is no seed endpoint. Export the demo backup the same way the UI does, then import it through the app:

```bash
pnpm demo-backup .proof/demo-backup.json
```

Drive (fresh volume, from the repo root):

```bash
~/.claude/bin/proof run proofs/instance.json --strict --viewport 390x844 --base-url http://localhost:8090
INSTANCE_URL=http://localhost:8090 pnpm e2e:instance
```

`proofs/instance.json` sets up the owner (`owner@example.test` / `correct-horse-battery`), so rerun it only on a fresh volume (`down -v` first). `pnpm e2e:instance` sets up or logs in (`INSTANCE_EMAIL`, `INSTANCE_PASSWORD`, `INSTANCE_SETUP_TOKEN` override the defaults) and its specs replace the instance data. `e2e-instance/notifications.spec.ts` also needs `TEST_HOOKS=true` and VAPID keys on the app (`pnpm --silent vapid:keys`) and reads Mailpit at `MAILPIT_URL` (default `http://localhost:8025`). It also builds and serves the local app on 4175 for the parity comparison; `LOCAL_PORT` changes that port and `LOCAL_URL` the whole URL.

Cleanup, only for the project you started, volumes included:

```bash
docker compose -p fr-proof down -v
```

Never run `down` on a project you did not start.

## Evidence

Follow the `proof-of-work` skill. Evidence goes to `.proof/<date>-<name>/` (screenshots `NN-*.png`, ARIA `NN-*.aria.txt`, `flow.mp4`, `report.md`, `result.json`). Read the ARIA snapshots, open the screenshots, and report with the `## Preuve` block, including what was not verified (other browsers, real data, print output as paper, the Safari share sheet).

## Cleanup

Stop only the server you started, by the id you saved, never by name:

```bash
kill "$(cat .proof/preview.pid)" && rm .proof/preview.pid
```

Leave `.proof/` evidence in place. Never touch another instance on 4173 or 5173. A proof run uses a fresh browser context, so there is no app data to reset.

## Helpers

This skill ships no script. The reusable assets are the scenarios in `proofs/` and the specs in `e2e/`.
