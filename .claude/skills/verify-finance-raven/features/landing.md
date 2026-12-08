# landing

The public page at `/decouvrir` (also where `/` sends a visitor who has not set up the app): a drawn figure of stacked piles, the headline "Chaque euro encaissé, déjà trié." and the "Commencer" button. Also called "la page d'accueil publique" or "la landing".

## Sub-features

- `landing-figure`: the Hairline figure draws in an SVG.
- `landing-start`: "Commencer" leads to the onboarding.
- `landing-fit`: the page fits a 360 px screen without horizontal scroll.

## How to get to it (user POV)

- Open `/` or `/decouvrir` with no stored data.

## Driving it with proof CLI and Playwright

Preconditions: an empty browser context (no `finance-raven:v1` key).

- `landing-figure`: `{ "goto": "/decouvrir" }`, `{ "waitFor": "[data-hairline=\"piles\"] svg path" }`, `{ "shot": "landing" }`.
- `landing-start`: `{ "click": "role=button[name=\"Commencer\"]" }` then `{ "expectUrl": "/bienvenue" }`.
- `landing-fit`: Playwright `e2e/smoke.spec.ts` ("landing page draws its figure and fits a 360px screen").

## Gotchas

- The figure animates; use `reducedMotion: "reduce"` and a short wait before a capture.
- Once data exists, `/` shows the accueil, not the landing; open `/decouvrir` directly to see it again.
