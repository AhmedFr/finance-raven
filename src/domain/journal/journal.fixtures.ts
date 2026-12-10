import type { JournalContext, JournalEvent } from "./journal.types";

export const CTX: JournalContext = { id: "ev1", at: "2026-12-10T14:30:00.000Z" };

export function makeJournalEvent(overrides: Partial<JournalEvent> = {}): JournalEvent {
  return { id: "x", at: "2026-12-10T10:00:00.000Z", kind: "entry_created", summary: "Résumé", subjectId: null, changes: [], ...overrides };
}
