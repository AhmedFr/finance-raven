import type { JournalChange, JournalContext, JournalEvent, JournalKind } from "./journal.types";

export function makeEvent(
  ctx: JournalContext,
  kind: JournalKind,
  summary: string,
  subjectId: string | null,
  changes: JournalChange[] = [],
): JournalEvent {
  return { id: ctx.id, at: ctx.at, kind, summary, subjectId, changes };
}
