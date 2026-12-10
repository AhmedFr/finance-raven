import type { Entry } from "../../domain/model.types";
import type { Suggestion } from "../../domain/reconciliation/reconciliation.types";
import { reconciliationEvent } from "../../domain/journal";
import { useAppStore } from "../../store/appStore";
import { journalContext } from "../../store/journalRecorders";
import { useStatementsStore } from "./statementsStore";

const transactionOf = (id: string) => useStatementsStore.getState().transactions.find((t) => t.id === id);

export function recordSuggestionConfirmed(suggestion: Suggestion): void {
  const tx = transactionOf(suggestion.transactionId);
  const app = useAppStore.getState();
  const input =
    suggestion.kind === "receipt"
      ? (() => {
          const entry = app.entries.find((e) => e.id === suggestion.entryId);
          return {
            kind: "receipt" as const,
            subjectId: suggestion.entryId,
            label: entry?.label ?? "",
            transactionLabel: tx?.rawLabel ?? "",
            date: tx?.date ?? suggestion.patch.date,
            amount: tx?.amount ?? suggestion.patch.amount,
            currency: tx?.currency ?? entry?.currency ?? "EUR",
          };
        })()
      : {
          kind: "tax_payment" as const,
          subjectId: suggestion.ref,
          label: suggestion.label,
          transactionLabel: tx?.rawLabel ?? "",
          date: tx?.date ?? "",
          amount: tx?.amount ?? 0,
          currency: tx?.currency ?? ("EUR" as const),
        };
  app.recordJournal([reconciliationEvent(journalContext(), input)]);
}

export function recordEntryLinked(transactionId: string, entry: Entry): void {
  const tx = transactionOf(transactionId);
  useAppStore.getState().recordJournal([
    reconciliationEvent(journalContext(), {
      kind: "receipt",
      subjectId: entry.id,
      label: entry.label,
      transactionLabel: tx?.rawLabel ?? "",
      date: tx?.date ?? entry.date,
      amount: tx?.amount ?? entry.amount,
      currency: tx?.currency ?? entry.currency,
    }),
  ]);
}
