import { declaredEur } from "./receiptEur";
import { guessSource } from "./sourceGuess";
import type { EntryDraft, EntryDraftInput } from "./reconciliation.types";

export function draftEntryFromTransaction({ transaction: tx, sources, rates }: EntryDraftInput): EntryDraft {
  const source = guessSource(tx, sources);
  return {
    date: tx.date,
    label: tx.counterparty ?? tx.rawLabel,
    amount: tx.amount,
    currency: tx.currency,
    eurReceived: declaredEur(tx.amount, tx.currency, tx.date, rates),
    status: "recu",
    zone: source?.zone ?? "FR",
    sourceId: source?.id ?? null,
  };
}
