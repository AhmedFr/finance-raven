import { proposalKey } from "../../../domain/caisses";
import type { ProposalRequest } from "../../../domain/caisses";
import type { RateLookup } from "../../../domain/fx/rates.types";
import type { Entry } from "../../../domain/model.types";
import { taxPaymentLabel } from "../../../domain/reconciliation";
import type { Transaction } from "../../../domain/statements/statements.types";
import { proposalAmount } from "../proposal";
import type { PendingRow } from "./useCaissesModel.types";

interface PendingRowsInput {
  entries: Entry[];
  transactions: Transaction[];
  eurOf: (entry: Entry) => number;
  lookup: RateLookup;
}

export function pendingRows(requests: ProposalRequest[], input: PendingRowsInput): PendingRow[] {
  return requests.map((request) => {
    const tx = request.transactionId ? input.transactions.find((t) => t.id === request.transactionId) : undefined;
    const amount = proposalAmount(request, input);
    if (request.kind === "tax_payment") {
      return { key: proposalKey(request), request, title: taxPaymentLabel(request.ref), date: tx?.date ?? "", amount };
    }
    const entry = input.entries.find((e) => e.id === request.entryId);
    return { key: proposalKey(request), request, title: entry?.label ?? tx?.rawLabel ?? "Encaissement", date: tx?.date ?? entry?.date ?? "", amount };
  });
}
