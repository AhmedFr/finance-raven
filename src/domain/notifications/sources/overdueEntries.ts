import type { Entry, Profile, Source } from "../../model.types";
import type { OverdueEntry } from "../notifications.types";
import { addDaysIso } from "../../dates/dates";
import { eurOf } from "../../ledger/ledger";

export function overdueEntries(
  entries: Entry[], sources: Source[], profile: Profile, today: string, graceDays: number,
): OverdueEntry[] {
  return entries
    .filter((e) => e.status === "prevu" && addDaysIso(e.date, graceDays) < today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .map((e) => ({
      entryId: e.id,
      label: e.label,
      client: sources.find((s) => s.id === e.sourceId)?.name ?? "Client",
      date: e.date,
      amountEur: eurOf(e, profile),
    }));
}
