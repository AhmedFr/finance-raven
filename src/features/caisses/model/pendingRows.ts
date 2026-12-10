import { paymentAmountEur, proposalKey } from "../../../domain/caisses";
import type { ProposalRequest } from "../../../domain/caisses";
import type { RateLookup } from "../../../domain/fx/rates.types";
import type { Entry } from "../../../domain/model.types";
import type { Transaction } from "../../../domain/statements/statements.types";
import type { PendingRow } from "./useCaissesModel.types";

export function pendingRows(requests: ProposalRequest[], entries: Entry[], transactions: Transaction[], lookup: RateLookup): PendingRow[] {
  return requests.map((request) => {
    const key = proposalKey(request);
    const tx = request.transactionId ? transactions.find((t) => t.id === request.transactionId) : undefined;
    const entry = request.kind === "receipt" ? entries.find((e) => e.id === request.entryId) : undefined;
    if (request.kind === "tax_payment") {
      const amount = tx ? paymentAmountEur(tx.amount, tx.currency, tx.date, lookup) : null;
      return { key, request, title: `Paiement d'impôt${tx?.counterparty ? ` : ${tx.counterparty}` : ""}`, date: tx?.date ?? "", amount };
    }
    const amount = tx
      ? paymentAmountEur(tx.amount, tx.currency, tx.date, lookup)
      : entry ? paymentAmountEur(entry.amount, entry.currency, entry.date, lookup) : null;
    return { key, request, title: entry?.label ?? tx?.rawLabel ?? "Encaissement", date: tx?.date ?? entry?.date ?? "", amount };
  });
}
