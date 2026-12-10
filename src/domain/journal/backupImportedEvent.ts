import type { JournalContext, JournalEvent } from "./journal.types";
import { makeEvent } from "./makeEvent";

export interface BackupCounts {
  entries: number;
  sources: number;
}

export function backupImportedEvent(ctx: JournalContext, counts: BackupCounts): JournalEvent {
  const entries = `${counts.entries} encaissement${counts.entries > 1 ? "s" : ""}`;
  const sources = `${counts.sources} client${counts.sources > 1 ? "s" : ""}`;
  return makeEvent(ctx, "backup_imported", `Sauvegarde importée : ${entries}, ${sources}`, null);
}
