# notifications

The page `/reglages/notifications` (nav section Données, page "Notifications"), holding the card "Notifications": reminders by push and by e-mail, sent by the self-hosted server. Also called "notifications", "rappels", "alertes".

## Sub-features

- `notifications-local`: in local mode the card shows `data-testid="notifications-local-note"` ("Les rappels par notification et par e-mail demandent le mode instance : c'est ton serveur qui les envoie. En mode local, rien ne quitte cet appareil."). No instance code is loaded (isolation test `NotificationsCard.isolation.test.tsx`).
- `notifications-settings`: in instance mode the card lazy loads the settings (`GET /api/notifications/settings`). Sections "Sur cet appareil" (switch "Notifications push"), "E-mail" (switch "E-mail", then field "Adresse e-mail" whose placeholder is the owner e-mail), "Alertes" (one switch per alert kind: Échéances, Paiement attendu non reçu, Relevé du mois manquant, Réserve fiscale trop basse, Seuils, Résumé de la semaine), "Délais" (fields "Jours d'avance pour les échéances", "Jours de grâce pour un paiement attendu", "Relevé attendu à partir du", switch "Heures calmes" with "Début" and "Fin"), button "Enregistrer" (disabled until something changes, toast "Réglages enregistrés").
- `notifications-push`: the "Notifications push" switch asks the permission, subscribes through the service worker with the server VAPID public key and posts the subscription. Hints for the states: browser without push (iPhone needs the app on the home screen, iOS 16.4 or more), permission refused, server without VAPID keys. Switching on or off changes the draft channel; "Enregistrer" stores it.
- `notifications-test`: button "Envoyer une notification de test" sends to the channels saved on the server; one `data-testid="test-result"` line per channel ("Push : envoyé", "E-mail : échec (détail)"). The test ignores quiet hours and is not stored in the history.
- `notifications-history`: "Dernières notifications" (`data-testid="history-item"`, title, date, channel results), refreshed after a test.
- `notifications-sw`: `public/push-sw.js` imported by the workbox service worker: `push` shows the notification (tag, url, icon) and posts `{ type: "finance-raven:push", payload }` to every window; `notificationclick` focuses or opens the url.

## How to get to it (user POV)

- Nav: sidebar or "Plus" sheet, section Données, link "Notifications" (`/reglages/notifications`). Instance mode needs a signed in session; local mode shows the explanation only.

## Driving it with proof CLI and Playwright

- Playwright instance: `e2e-instance/notifications.spec.ts` (needs the compose stack with `TEST_HOOKS=true`, VAPID keys and Mailpit; `MAILPIT_URL`, default `http://localhost:8025`). Helpers in `e2e-instance/helpers/{pushKeys,decryptPush,fakePushSubscription,serviceWorkerPush,mailpit,testHooks}.ts`, constants in `e2e-instance/notifications.constants.ts`. Captures with `NOTIF_SHOTS_DIR` (card at 360 px, light and dark).
- No third-party push service is contacted: an init script replaces `PushManager.prototype.subscribe` and `getSubscription` with a fake subscription whose endpoint is `http://127.0.0.1:8080/__test/push-sink/<id>` and whose keys the test generated. The server really encrypts (VAPID, aes128gcm) and posts to its own sink; the test decrypts the body (RFC 8291 with node crypto) and hands the plaintext to the real service worker with CDP `ServiceWorker.deliverPushMessage`. The assertions read the `finance-raven:push` message and `registration.getNotifications()`.
- Flow: session, import `fixtures/releves/base-backup.json`, `PUT /api/accounts/acc-notifications-e2e` (no statement), `/reglages/notifications`: push on, e-mail on, "Enregistrer", "Envoyer une notification de test" (sink, SW, Mailpit), then `POST /api/test/notifications/run` at the fixture instant `2026-12-26T09:00:00+01:00` (Paris, outside quiet hours 21:00-08:00): the URSSAF payment due on 2026-12-31 is within the 7 lead days and, from the 5th, the November statement of the new account is missing. Running the same instant again sends nothing.
- Proof CLI cannot drive push permission or the service worker: use the Playwright spec.

## Gotchas

- The switches are visually hidden inputs: click the label (`label` with the exact text), then check `role=switch`.
- The test notification uses the saved prefs: save before sending.
- The test hooks (`/api/test/notifications/run`, `/__test/push-sink`) exist only when the server runs with `TEST_HOOKS=true`.
- Local mode never shows the settings: do not look for the switches there.
