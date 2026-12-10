import type { AlertSources, SourcesInput } from "./notifications.types";
import { missingStatements } from "../checks/missingStatements";
import { buildChecks } from "../checks/checks";
import { yearOf } from "../dates/dates";
import { createLedger } from "../ledger/ledger";
import { availableYears, keepAside } from "../summary/summary";
import { THRESHOLD_CHECK_IDS } from "./notifications.constants";
import { deadlineSources } from "./sources/deadlineSources";
import { overdueEntries } from "./sources/overdueEntries";
import { reserveSource } from "./sources/reserveSource";

export function alertSourcesFromState({ state, accounts, statements, today, prefs }: SourcesInput): AlertSources {
  const { profile, entries, paid, bascule, caisses } = state;
  const ledger = createLedger(profile, entries);
  const years = availableYears(profile, entries, today);
  const year = yearOf(today);
  const keep = keepAside(ledger, paid, years, year);
  const reserve = reserveSource(caisses, keep.total);
  const checks = buildChecks({
    ledger, year, today, lastExportAt: null, activities: bascule.activities, reserve,
  }).filter((c) => (THRESHOLD_CHECK_IDS as readonly string[]).includes(c.id));
  return {
    deadlines: deadlineSources(ledger, state, today, prefs),
    missingStatements: Number(today.slice(8, 10)) >= prefs.statementDay ? missingStatements(accounts, statements, today) : [],
    overdueEntries: overdueEntries(entries, state.sources, profile, today, prefs.paymentGraceDays),
    reserve,
    checks,
  };
}
