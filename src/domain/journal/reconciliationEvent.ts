import { formatDay, formatMoney } from "../format/format";
import type { Currency } from "../model.types";
import type { JournalContext, JournalEvent } from "./journal.types";
import { makeEvent } from "./makeEvent";

export interface ReconciliationEventInput {
  kind: "receipt" | "tax_payment";
  subjectId: string;
  label: string;
  transactionLabel: string;
  date: string;
  amount: number;
  currency: Currency;
}

const SUBJECTS = { receipt: "encaissement", tax_payment: "paiement d'impôt" } as const;

export function reconciliationEvent(ctx: JournalContext, input: ReconciliationEventInput): JournalEvent {
  const bank = `« ${input.transactionLabel} » (${formatDay(input.date)}, ${formatMoney(input.amount, input.currency)})`;
  const summary = `Rapprochement confirmé : ${SUBJECTS[input.kind]} « ${input.label} » avec la ligne ${bank}`;
  return makeEvent(ctx, "reconciliation_confirmed", summary, input.subjectId);
}
