import type { JournalFilterState } from "../journal.types";

export interface JournalFiltersProps {
  value: JournalFilterState;
  onChange: (next: JournalFilterState) => void;
}
