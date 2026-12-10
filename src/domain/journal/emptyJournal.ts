import type { JournalLog } from "./journal.types";

export function emptyJournal(): JournalLog {
  return { events: [], dropped: 0 };
}
