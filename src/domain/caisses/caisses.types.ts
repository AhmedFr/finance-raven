import type { Currency } from "../model.types";
import type { RateLookup } from "../fx/rates.types";
import type { Account, BalanceSnapshot, Transaction } from "../statements/statements.types";

export type EnvelopeKind = "reserve_fiscale" | "vie_courante" | "epargne";

export interface Envelope {
  id: string;
  label: string;
  goal: number | null;
  targetDate: string | null;
  accountId: string | null;
  priority: number;
  kind: EnvelopeKind;
}

export type AllocationOrigin = "split" | "tax_payment" | "manual" | "opening";

export interface Allocation {
  id: string;
  envelopeId: string;
  date: string;
  amount: number;
  origin: AllocationOrigin;
  transactionId: string | null;
  entryId: string | null;
  taxPaymentRef: string | null;
}

export interface PercentStep {
  kind: "percent_of_gross";
  envelopeId: string;
  percent: number;
}

export interface FixedStep {
  kind: "fixed";
  envelopeId: string;
  amount: number;
}

export interface RemainderShare {
  envelopeId: string;
  percent: number;
  capAtGoal: boolean;
}

export interface RemainderStep {
  kind: "remainder";
  shares: RemainderShare[];
}

export type SplitStep = PercentStep | FixedStep | RemainderStep;
export type SplitStepKind = SplitStep["kind"];

export interface SplitRule {
  steps: SplitStep[];
}

export interface CaissesData {
  setupAt: string | null;
  trackFrom: string | null;
  envelopes: Envelope[];
  allocations: Allocation[];
  rule: SplitRule;
  dismissed: string[];
}

export interface SplitLine {
  envelopeId: string;
  amount: number;
  step: SplitStepKind;
  capped: boolean;
}

export interface SplitResult {
  gross: number;
  lines: SplitLine[];
  unallocated: number;
}

export interface SplitInput {
  gross: number;
  rule: SplitRule;
  envelopes: Envelope[];
  balances: Record<string, number>;
}

export type SplitRuleIssueCode =
  | "unknown_envelope"
  | "percent_out_of_range"
  | "negative_amount"
  | "shares_over_100"
  | "duplicate_remainder"
  | "duplicate_share";

export interface SplitRuleIssue {
  code: SplitRuleIssueCode;
  stepIndex: number;
  message: string;
}

export interface AccountMove {
  envelopeId: string;
  fromAccountId: string | null;
  toAccountId: string | null;
  amount: number;
}

export interface ProposedTransfer {
  fromAccountId: string;
  toAccountId: string;
  amount: number;
  envelopeIds: string[];
}

export type GoalBasis = "receipts" | "pace";

export interface GoalProjection {
  reached: boolean;
  monthlyPace: number;
  date: string | null;
  basis: GoalBasis | null;
  until: string | null;
}

export interface GoalProjectionInput {
  goal: number | null;
  balance: number;
  allocations: Allocation[];
  today: string;
}

export interface EnvelopeView {
  envelope: Envelope;
  balance: number;
  progress: number | null;
  projection: GoalProjection;
}

export interface UnallocatedInput {
  accounts: Account[];
  balances: BalanceSnapshot[];
  transactions: Transaction[];
  lookup: RateLookup;
  allocated: number;
}

export interface UnallocatedMoney {
  accountsTotal: number;
  allocated: number;
  unallocated: number;
  missingAccounts: number;
}

export type ReserveLevel = "ok" | "low";

export interface ReserveStatus {
  envelopeId: string;
  balance: number;
  due: number;
  shortfall: number;
  level: ReserveLevel;
}

export type ProposalRequest =
  | { kind: "receipt"; entryId: string; transactionId: string | null }
  | { kind: "tax_payment"; transactionId: string; ref: string };

export interface PendingInput {
  caisses: CaissesData;
  entries: Array<{ id: string; date: string; status: "recu" | "prevu" }>;
  transactions: Transaction[];
  accounts: Account[];
}

export interface PaymentAmountInput {
  amount: number;
  currency: Currency;
  date: string;
  lookup: RateLookup;
}
