import type { Suggestion } from "../../domain/reconciliation/reconciliation.types";
import { useAppStore } from "../../store/appStore";
import { useStatementsStore } from "./statementsStore";

export async function applySuggestion(suggestion: Suggestion): Promise<void> {
  const app = useAppStore.getState();
  const patch = useStatementsStore.getState().patchTransactions;
  if (suggestion.kind === "receipt") {
    app.updateEntry(suggestion.entryId, suggestion.patch);
    await patch([{ id: suggestion.transactionId, patch: { entryId: suggestion.entryId } }]);
    return;
  }
  app.setPaid(suggestion.paidKind, suggestion.key, true);
  await patch([{ id: suggestion.transactionId, patch: { taxPaymentRef: suggestion.ref } }]);
}
