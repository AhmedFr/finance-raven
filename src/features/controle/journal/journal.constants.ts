import type { JournalFilterState } from "./journal.types";

export const EMPTY_FILTERS: JournalFilterState = { kind: "all", from: "", to: "", query: "" };
export const ALL_KINDS_LABEL = "Tous";

export const JOURNAL_EXPORT_ERROR = "Le journal n'a pas pu être exporté, réessaie.";
