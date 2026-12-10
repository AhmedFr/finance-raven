import type { JournalFilter } from "../../../domain/journal/journal.types";
import type { JournalFilterState } from "./journal.types";

export function toJournalFilter(state: JournalFilterState): JournalFilter {
  const filter: JournalFilter = {};
  if (state.kind !== "all") filter.kinds = [state.kind];
  if (state.from) filter.from = state.from;
  if (state.to) filter.to = state.to;
  if (state.query.trim()) filter.query = state.query.trim();
  return filter;
}
