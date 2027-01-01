# bascule-simulateur

Second section (`/bascule/simulateur`): compares the ways to run the activity for a chosen year: micro-entreprise (barème or versement libératoire), EI au réel, EURL à l'IS and SASU à l'IS. Each option shows what stays in your pocket (a low to high range), what stays in the company, cotisations, income tax, corporate tax, dividend tax, fixed costs, retirement quarters and warnings; every assumption is listed with its source link and a verified flag. Also called "le simulateur de statut" or "le comparateur".

## Sub-features

- `sim-controls`: select "Année", number "CA de l'année" (defaults to the calendar total of that year), ranges "Part en rémunération" and "Part distribuée en dividendes", numbers "Charges annuelles" (default includes pro expenses), "Parts fiscales", "Autres revenus du foyer".
- `sim-results`: four blocks `data-testid="status-result-micro"`, `status-result-ei_reel`, `status-result-eurl_is`, `status-result-sasu_is`, each with "Net dans ta poche".
- `sim-compare`: "Comparer d'un coup d'œil" at the top of the results, one row per choice `data-testid="compare-micro_bareme|micro_vfl|ei_reel|eurl_is|sasu_is"`: net per year and month, difference with the current micro regime ("Ta base" on that row), retirement quarters, "Meilleur net". Stacked blocks below 720 px, a table with one line per choice from 720 px. A versement libératoire row not active on the profile says "Sous conditions", or "Trop tard pour <année>" once the option date is passed (amount and difference stay, never "Meilleur net"); micro rows say "Plus possible cette année-là" once the exit calendar leaves the regime.
- `sim-vfl`: `data-testid="vfl-conditions"`: household threshold (per part x parts, year N-2), option deadline for the chosen year, "Date passée", and that the app cannot check the reference income.
- `sim-best-split`: in the EURL and SASU blocks, "Meilleure répartition : ..." with "X € de plus qu'avec tes parts" and the button "Utiliser ces parts", which writes the two sliders; with no gain it reads "tes parts sont déjà les meilleures" and has no button.
- `sim-assumptions`: heading "Hypothèses" then the list, with unverified ones flagged.
- `sim-warnings`: SASU or EURL with a zero salary warns about retirement quarters, also inside the best split when the best split has no salary.
- `sim-persist`: control values are saved per year in the store.

## How to get to it (user POV)

- Mobile: "Plus" sheet, link "Simulateur" (or "Bascule", then the sub-nav). Desktop: sidebar link "Simulateur". Or `/bascule/simulateur`.

## Driving it with proof CLI and Playwright

Preconditions: demo data loaded.

- `sim-results`: scenario `proofs/bascule-simulateur.json`: goto `/bascule/simulateur`, `expectVisible` `[data-testid="status-result-sasu_is"]`, `expectText` "Net dans ta poche", `aria`, `shot`.
- `sim-controls`: in Playwright, `getByLabel("Part en rémunération").fill("<value inside min and max>")`, then check that the SASU block text changed (see `e2e/bascule.spec.ts`).
- `sim-assumptions`: `expectVisible` `text=Hypothèses`.
- `sim-compare`, `sim-vfl`, `sim-best-split`: see `e2e/simulateur.spec.ts`.

## Gotchas

- The best split is searched after the first render: rows and blocks say "Calcul en cours…" first, and no row is "Meilleur net" until both searches are done. Moving a share slider does not restart it.
- The engine is loaded lazily: results appear after a short delay, so wait on the result block, never on a fixed time.
- Range inputs take values inside their `min` and `max`; read those attributes before filling.
- Numbers are estimates with ranges, not a single truth: compare structure (which option is higher, warnings present), not exact euros, unless a unit test covers the case.
- The charges default to the sum of the charges typed in the dossier for that year plus the pro expenses of that year (pro purchases and the yearly cost of pro subscriptions, from the Dépenses tab). The hint under "Charges annuelles" reads "Par défaut : charges du dossier <manual> + dépenses pro <total>", both in whole euros, and the field holds their sum in whole euros (600 € + 2 268 € gives 2868). Typing a value overrides the default for that year.
