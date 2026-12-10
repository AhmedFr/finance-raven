import type { EntryDraft } from "../../domain/reconciliation/reconciliation.types";
import type { Entry } from "../../domain/model.types";
import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "./statementsStore";

export async function createEntryFromTransaction(transactionId: string, draft: EntryDraft & { sourceId: string }): Promise<Entry> {
  const entry = useAppStore.getState().addEntry(draft);
  try {
    await useStatementsStore.getState().patchTransactions([{ id: transactionId, patch: { entryId: entry.id } }]);
  } catch (error) {
    useAppStore.getState().removeEntry(entry.id);
    throw error;
  }
  return entry;
}
