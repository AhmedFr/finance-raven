import type { Suggestion } from "../../domain/reconciliation/reconciliation.types";
import { useAppStore } from "../../store/appStore";
import { recordSuggestionConfirmed } from "./reconciliationJournal";
import { useStatementsStore } from "./statementsStore";

export async function applySuggestion(suggestion: Suggestion): Promise<void> {
  const app = useAppStore.getState();
  const patch = useStatementsStore.getState().patchTransactions;
  if (suggestion.kind === "receipt") {
    await patch([{ id: suggestion.transactionId, patch: { entryId: suggestion.entryId } }]);
    app.updateEntry(suggestion.entryId, suggestion.patch);
  } else {
    await patch([{ id: suggestion.transactionId, patch: { taxPaymentRef: suggestion.ref } }]);
    app.setPaid(suggestion.paidKind, suggestion.key, true);
  }
  recordSuggestionConfirmed(suggestion);
}
