import type { JournalFilterState } from "./journal.types";

export const EMPTY_FILTERS: JournalFilterState = { kind: "all", from: "", to: "", query: "" };
export const ALL_KINDS_LABEL = "Tous";
