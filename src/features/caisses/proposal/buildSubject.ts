import type { ProposalRequest } from "../../../domain/caisses";
import type { Entry } from "../../../domain/model.types";
import type { RateLookup } from "../../../domain/fx/rates.types";
import type { Transaction } from "../../../domain/statements/statements.types";
import type { ProposalSubject } from "./proposal.types";
import { proposalAmount } from "./proposalAmount";

interface SubjectInput {
  request: ProposalRequest;
  entries: Entry[];
  transactions: Transaction[];
  eurOf: (entry: Entry) => number;
  lookup: RateLookup;
}

export function buildSubject({ request, entries, transactions, eurOf, lookup }: SubjectInput): ProposalSubject | null {
  const transaction = request.transactionId ? transactions.find((t) => t.id === request.transactionId) ?? null : null;
  if (request.kind === "tax_payment") {
    if (!transaction) return null;
    const amount = proposalAmount(request, { entries, transactions, eurOf, lookup }) ?? 0;
    return { request, label: transaction.rawLabel, date: transaction.date, amount, fixedAccountId: transaction.accountId, entryId: null };
  }
  const entry = entries.find((e) => e.id === request.entryId);
  if (!entry || (request.transactionId && !transaction)) return null;
  return {
    request,
    label: entry.label,
    date: transaction?.date ?? entry.date,
    amount: proposalAmount(request, { entries, transactions, eurOf, lookup }) ?? 0,
    fixedAccountId: transaction?.accountId ?? null,
    entryId: entry.id,
  };
}
