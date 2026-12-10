import type { Account, Transaction } from "../statements/statements.types";
import type { RateLookup } from "../fx/rates.types";

export interface DebtSchedule {
  monthlyAmount: number;
  firstDueDate: string;
}

export interface DebtRepayment {
  id: string;
  date: string;
  amount: number;
  transactionId: string | null;
}

export interface Debt {
  id: string;
  creditor: string;
  amount: number;
  startDate: string;
  schedule: DebtSchedule | null;
  repayments: DebtRepayment[];
}

export type DebtInput = Omit<Debt, "id" | "repayments">;
export type DebtPatch = Partial<DebtInput>;
export type RepaymentInput = Omit<DebtRepayment, "id">;

export interface DebtSummary {
  debtId: string;
  repaid: number;
  remaining: number;
  progress: number;
  pace: number | null;
  projectedEnd: string | null;
  settled: boolean;
}

export interface RepaymentSuggestion {
  id: string;
  debtId: string;
  transactionId: string;
  date: string;
  amount: number;
  score: number;
}

export interface RepaymentInputData {
  debts: Debt[];
  transactions: Transaction[];
  accounts: Account[];
  lookup: RateLookup;
  excludedTransactionIds: ReadonlySet<string>;
}
