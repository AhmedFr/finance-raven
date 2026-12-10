import { toCsv } from "../../lib/csv";
import type { CsvCell } from "../../lib/csv";
import type { JournalEvent } from "./journal.types";
import { JOURNAL_CSV_HEADERS, JOURNAL_KIND_LABELS } from "./journal.constants";

export function journalCsv(events: JournalEvent[]): string {
  const rows: CsvCell[][] = [[...JOURNAL_CSV_HEADERS]];
  for (const event of events) {
    const base: CsvCell[] = [event.at.slice(0, 16).replace("T", " "), JOURNAL_KIND_LABELS[event.kind], event.summary];
    if (event.changes.length === 0) rows.push([...base, "", "", ""]);
    for (const c of event.changes) rows.push([...base, c.field, c.before, c.after]);
  }
  return toCsv(rows);
}
