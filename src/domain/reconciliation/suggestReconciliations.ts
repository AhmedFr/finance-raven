import type { ReconciliationInput, Suggestion } from "./reconciliation.types";
import { suggestReceipts } from "./suggestReceipts";
import { suggestTaxPayments } from "./suggestTaxPayments";

export function suggestReconciliations(input: ReconciliationInput): Suggestion[] {
  return [...suggestReceipts(input), ...suggestTaxPayments(input)];
}
