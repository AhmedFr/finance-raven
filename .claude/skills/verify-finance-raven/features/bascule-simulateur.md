# bascule-simulateur

Second section (`/bascule/simulateur`): compares four ways to run the activity for a chosen year: micro-entreprise, EI au réel, EURL à l'IS and SASU à l'IS. Each option shows what stays in your pocket (a low to high range), what stays in the company, cotisations, income tax, corporate tax, dividend tax, fixed costs, retirement quarters and warnings; every assumption is listed with its source link and a verified flag. Also called "le simulateur de statut" or "le comparateur".

## Sub-features

- `sim-controls`: select "Année", number "CA de l'année" (defaults to the calendar total of that year), ranges "Part en rémunération" and "Part distribuée en dividendes", numbers "Charges annuelles" (default includes pro expenses), "Parts fiscales", "Autres revenus du foyer".
- `sim-results`: four blocks `data-testid="status-result-micro"`, `status-result-ei_reel`, `status-result-eurl_is`, `status-result-sasu_is`, each with "Net dans ta poche".
- `sim-assumptions`: heading "Hypothèses" then the list, with unverified ones flagged.
- `sim-warnings`: SASU with a zero salary shows 0 retirement quarters and a warning.
- `sim-persist`: control values are saved per year in the store.

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Simulateur" (or "Bascule", then the sub-nav). Desktop: sidebar link "Simulateur". Or `/bascule/simulateur`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `sim-results`: scenario `proofs/bascule-simulateur.json`: goto `/bascule/simulateur`, `expectVisible` `[data-testid="status-result-sasu_is"]`, `expectText` "Net dans ta poche", `aria`, `shot`.
- `sim-controls`: in Playwright, `getByLabel("Part en rémunération").fill("<value inside min and max>")`, then check that the SASU block text changed (see `e2e/bascule.spec.ts`).
- `sim-assumptions`: `expectVisible` `text=Hypothèses`.

## Gotchas

- The engine is loaded lazily: results appear after a short delay, so wait on the result block, never on a fixed time.
- Range inputs take values inside their `min` and `max`; read those attributes before filling.
- Numbers are estimates with ranges, not a single truth: compare structure (which option is higher, warnings present), not exact euros, unless a unit test covers the case.
- The charges default to the sum of the charges typed in the dossier for that year plus the pro expenses of that year (pro purchases and the yearly cost of pro subscriptions, from the Dépenses tab). The hint under "Charges annuelles" reads "Par défaut : charges du dossier <manual> + dépenses pro <total>", both in whole euros, and the field holds their sum in whole euros (600 € + 2 268 € gives 2868). Typing a value overrides the default for that year.
