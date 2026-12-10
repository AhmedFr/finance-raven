import { paymentAmountEur, type ProposalRequest } from "../../../domain/caisses";
import type { Entry } from "../../../domain/model.types";
import type { RateLookup } from "../../../domain/fx/rates.types";
import type { Transaction } from "../../../domain/statements/statements.types";

interface AmountInput {
  entries: Entry[];
  transactions: Transaction[];
  eurOf: (entry: Entry) => number;
  lookup: RateLookup;
}

export function proposalAmount(request: ProposalRequest, { entries, transactions, eurOf, lookup }: AmountInput): number | null {
  if (request.kind === "receipt") {
    const entry = entries.find((e) => e.id === request.entryId);
    return entry ? eurOf(entry) : null;
  }
  const transaction = transactions.find((t) => t.id === request.transactionId);
  return transaction ? paymentAmountEur(transaction.amount, transaction.currency, transaction.date, lookup) : null;
}
