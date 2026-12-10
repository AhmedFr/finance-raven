import type { Entry } from "../../../../domain/model.types";
import type { Suggestion } from "../../../../domain/reconciliation/reconciliation.types";

export const ENTRY_FIXTURE: Entry = {
  id: "e1", date: "2026-11-05", sourceId: "s1", label: "Mission novembre", amount: 3000, currency: "EUR", eurReceived: null, status: "prevu", zone: "FR",
};
export const RECEIPT_FIXTURE: Suggestion = {
  kind: "receipt", id: "receipt:t1", transactionId: "t1", entryId: "e1", score: 0.9,
  patch: { status: "recu", date: "2026-11-06", amount: 3000, eurReceived: null },
};
export const TAX_FIXTURE: Suggestion = {
  kind: "taxPayment", id: "taxPayment:t2", transactionId: "t2", paidKind: "urssaf", key: "2026-10", ref: "urssaf:2026-10", label: "Paiement URSSAF, période oct. 2026",
};
