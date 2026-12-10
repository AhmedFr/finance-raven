import type { JournalEvent, JournalLog } from "./journal.types";
import { JOURNAL_LIMIT } from "./journal.constants";

export function appendJournal(log: JournalLog, events: JournalEvent[], limit: number = JOURNAL_LIMIT): JournalLog {
  const all = [...log.events, ...events];
  const removed = Math.max(0, all.length - limit);
  return { events: removed > 0 ? all.slice(removed) : all, dropped: log.dropped + removed };
}
