import type { JournalEvent, JournalFilter } from "./journal.types";
import { searchText } from "./searchText";

function haystack(event: JournalEvent): string {
  const parts = [event.summary];
  for (const c of event.changes) parts.push(c.field, c.before, c.after);
  return searchText(parts.join("\n"));
}

const utcDay = (at: string) => at.slice(0, 10);

export function filterJournal(events: JournalEvent[], filter: JournalFilter, dayOf: (at: string) => string = utcDay): JournalEvent[] {
  const query = filter.query ? searchText(filter.query.trim()) : "";
  const kinds = filter.kinds && filter.kinds.length > 0 ? new Set(filter.kinds) : null;
  return events
    .map((event, index) => ({ event, index }))
    .filter(({ event }) => {
      const day = dayOf(event.at);
      if (kinds && !kinds.has(event.kind)) return false;
      if (filter.from && day < filter.from) return false;
      if (filter.to && day > filter.to) return false;
      return query === "" || haystack(event).includes(query);
    })
    .sort((a, b) => (a.event.at === b.event.at ? b.index - a.index : a.event.at < b.event.at ? 1 : -1))
    .map(({ event }) => event);
}
