import type { JournalKind } from "../../../domain/journal/journal.types";

export type KindFilter = JournalKind | "all";

export interface JournalFilterState {
  kind: KindFilter;
  from: string;
  to: string;
  query: string;
}
