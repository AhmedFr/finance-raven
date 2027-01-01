# instance

Self-hosted mode. The same app is served by the Node server of a Docker compose instance: one owner account (password, optional passkey), the app data stored on the server with a revision, and a JSON backup import. The static build served without a server stays local only and shows none of this. Also called "l'instance", "le mode serveur", "le mode self-hosted".

## Sub-features

- `instance-setup`: first launch on a fresh volume. `h1` "Créer ton compte", fields "E-mail", "Mot de passe", "Confirme le mot de passe" (12 characters minimum), "Code d'installation" only when the server has a `SETUP_TOKEN`, button "Créer le compte". Mismatch error "Les deux mots de passe ne correspondent pas.". Then `h1` "Ajouter une passkey ?" with "Ajouter une passkey" and "Plus tard".
- `instance-login`: `h1` "Connexion", fields "E-mail" and "Mot de passe", button "Se connecter", and "Se connecter avec une passkey" once a passkey exists. Errors in `role=alert`: "E-mail ou mot de passe incorrect.", "Trop de tentatives. Réessaie dans {n} minutes.", "Instance injoignable. Vérifie ta connexion.".
- `instance-passkey`: Réglages "Ajouter une passkey" (secondary button, same row and same sizing as "Se déconnecter": side by side on desktop, stacked full width at 360 px), the count ("Aucune passkey", "1 passkey", "{n} passkeys"), login with it.
- `instance-sync`: edits are saved to the server after a short delay. A device holding an older revision gets the notice "Tes données ont changé sur un autre appareil. La dernière version a été rechargée." and the other device's data. Reload guarantee: an edit followed at once by a page reload (before the short delay) is still there after the reload and on the server. The last edit is kept in `localStorage` (`finance-raven:instance-pending`) and flushed with `keepalive` on `pagehide` and `visibilitychange` hidden; on the next load it is pushed again if the server still has the revision it was based on, otherwise the server copy wins and the notice "Une modification faite juste avant le rechargement n'a pas pu être enregistrée : une version plus récente existe sur ton instance." shows.
- `instance-offline`: with the server unreachable the app shows the last copy read only, `[data-testid="offline-banner"]` "Hors ligne : tu vois la dernière copie enregistrée. Tes modifications ne seront pas enregistrées.", and Réglages shows "Hors ligne : lecture seule".
- `instance-import`: landing "J'ai une sauvegarde" (not onboarded) or Réglages "Importer une sauvegarde", then "Remplacer"; notice "Sauvegarde importée sur ton instance.". Backups of version 1 to 6 are accepted; a version 4 backup also replaces the accounts, statements and transactions, version 1 to 3 leave them untouched.
- `instance-session`: Réglages "Instance" card (`[data-testid="instance-user"]`, `[data-testid="sync-status"]`), "Se déconnecter" back to the login screen, notice "Ta session a expiré. Reconnecte-toi." when the cookie is gone.

Loading phases carry `aria-busy="true"` and the text "Chargement de ton instance…".

## How to get to it (user POV)

- Open the instance URL. Fresh volume: setup screen. Owner exists and no cookie: login screen. Signed in: the normal app.
- Pages that are not dock tabs (Encaissements, Impôts, Réglages...) are reached with `role=button[name="Plus"]` then `role=dialog[name="Toutes les pages"] >> role=link[name="..."]`.
- Réglages ("Plus" sheet or `/reglages`) holds the instance card, the passkey button and the sign out button.

## Driving it with proof CLI and Playwright

Preconditions: an instance launched as in `SKILL.md` "Instance mode", `.proof/demo-backup.json` made by `pnpm demo-backup`.

- Whole flow: `~/.claude/bin/proof run proofs/instance.json --strict --viewport 390x844 --base-url http://localhost:<port>` (fresh volume: setup, "Plus tard", landing import, five screens, Réglages card, sign out, sign in).
- Password fields are not textboxes: use `input[autocomplete="new-password"] >> nth=0` and `>> nth=1` for setup, `input[autocomplete="current-password"]` for login, `input[type=email]` for the e-mail.
- Playwright specs in `e2e-instance/` (`pnpm e2e:instance`, `INSTANCE_URL`): `parity.spec.ts` (demo figures equal in local mode and on the instance, after reload, in a second context), `auth.spec.ts` (wrong password, passkey), `sync.spec.ts` (conflict, offline, edit then immediate reload), `patrimoine.spec.ts` (an asset added on the instance is stored in `data.patrimoine.assets` of `/api/state` and survives a reload), `releves.spec.ts` (four statements, reconciliation, stored original files through `GET /api/statements` and `GET /api/statements/<id>/file`), `notifications.spec.ts` (Web Push and e-mail, see notifications.md). Helpers in `e2e-instance/helpers/`.
- Passkey: a virtual authenticator through CDP, `page.context().newCDPSession(page)`, `WebAuthn.enable`, then `WebAuthn.addVirtualAuthenticator` with `protocol: "ctap2"`, `transport: "internal"`, `hasResidentKey`, `hasUserVerification`, `isUserVerified`, `automaticPresenceSimulation` (see `helpers/virtualAuthenticator.ts`). The proof CLI cannot do this.
- Two devices: two browser contexts logged in to the same instance. Wait for the server copy with `page.request.get("/api/state")` rather than a fixed delay.
- Offline: `context.setOffline(true)` then reload, only after the service worker controls the page (`navigator.serviceWorker.ready`, reload, `navigator.serviceWorker.controller` not null).

## Gotchas

- The setup screen only shows on a fresh volume. To see it again: `docker compose -p <name> down -v` then `up` again. `proofs/instance.json` needs it.
- Login is rate limited: 5 failed attempts per IP in 15 minutes give "Trop de tentatives." (429). Do not loop on wrong passwords.
- Passkeys need `localhost` or https, and `PUBLIC_URL` equal to the URL in the browser.
- Offline needs the service worker: a first online load, then a reload, before going offline. In a plain browser profile without the worker the offline reload is a browser error page.
- A 4xx during a normal flow is a bug: the proof runs with `--strict` and the browser logs 4xx as console errors. The deliberate ones (wrong password, conflict) live in Playwright specs, not in `proofs/instance.json`.
- Import and the specs replace the instance data. Use a throwaway project.
- Local mode never shows any of this: a static preview has no `/api/instance`, the app falls back to local after a short probe.
