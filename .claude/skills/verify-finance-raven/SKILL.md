---
name: verify-finance-raven
description: Launch finance-raven (a local-first PWA for French micro-entrepreneurs, React and Vite, data in localStorage), drive it in a browser as a user and prove a feature works. Use before and after changing any screen (landing, onboarding, accueil, encaissements, depenses, impots, reglages, bascule) and when the user names a part of the UI.
---

# Verify finance-raven

The app has no server and no account. State lives in the browser `localStorage` under the key `finance-raven:v1`, so every browser context starts empty and a feature run needs seed data. The fast seed is the demo button on `/bienvenue`.

Read `features/README.md` first: it lists every feature, the stable handles and the proof rules.

## Launch

Build and serve the production bundle (the service worker and lazy chunks only behave like production there):

```bash
pnpm build && pnpm preview --port 4180 --strictPort
```

Pick a free port yourself (`lsof -nP -iTCP:4180 -sTCP:LISTEN` must print nothing). Do not use 4173 for a manual run: `playwright.config.ts` starts its own server there with `reuseExistingServer` enabled locally, so a server of yours left on 4173 would be reused silently by `pnpm e2e` and could serve a stale build.

The app is usable when `curl -s http://localhost:4180/ | grep -c finance-raven` prints at least 1 and `/bienvenue` renders the heading "Bienvenue" in a browser. From an empty browser there is nothing to migrate: the store starts at version 3 and a persisted version 1 or 2 state is migrated on load (see `features/bascule-dossier.md` for the seeding recipe used by `e2e/bascule.spec.ts`).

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

- `~/.claude/bin/proof run proofs/<scenario>.json --strict --base-url http://localhost:4180` for a reviewable proof (screenshots, ARIA snapshots, video, report). Scenarios live in `proofs/`: `depenses.json`, `bascule-calendrier.json`, `bascule-simulateur.json`, `bascule-activites.json`, `bascule-dossier.json`. Each starts at `/bienvenue`, clicks "Essayer avec des données de démo", then drives its section.
- Playwright for anything the proof CLI cannot do: `pnpm exec playwright test e2e/bascule.spec.ts --project=mobile` (it starts or reuses the server on 4173), dark mode, seeding a persisted state, downloads.

Dark mode: the design follows `prefers-color-scheme`. The proof CLI cannot emulate it, so dark captures go through Playwright `page.emulateMedia({ colorScheme: "dark" })` (see `e2e/screenshots.spec.ts`, which writes to `SHOTS_DIR`, default `docs/screenshots`, when `SCREENSHOTS=1`).

Mobile first: use `--viewport 390x844` for proofs and check 360 px for overflow.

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
