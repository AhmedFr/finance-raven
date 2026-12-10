import type { AppState } from "./appStore.types";
import { backupImportedEvent } from "../domain/journal";
import { withEvents } from "./controlOps";
import { journalContext } from "./journalRecorders";

export function importedWithJournal(imported: AppState): AppState {
  const event = backupImportedEvent(journalContext(), {
    entries: imported.entries.length,
    sources: imported.sources.length,
  });
  return { ...imported, control: withEvents(imported.control, [event]) };
}
