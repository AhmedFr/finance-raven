import type { Currency } from "../model.types";
import type { RateLookup } from "../fx/rates.types";
import type { AssetKind, Asset } from "../assets/assets.types";
import type { Account, AccountKind, AccountScope, BalanceSnapshot, Transaction } from "../statements/statements.types";

export interface NetWorthDebt {
  id: string;
  creditor: string;
  amount: number;
  startDate: string;
  repayments: Array<{ date: string; amount: number }>;
}

export type AccountLineStatus = "ok" | "missing_balance" | "missing_rate";

export interface AccountLine {
  accountId: string;
  bank: string;
  label: string;
  scope: AccountScope;
  kind: AccountKind;
  currency: Currency;
  amount: number | null;
  date: string | null;
  eur: number | null;
  status: AccountLineStatus;
}

export interface AssetLine {
  assetId: string;
  label: string;
  kind: AssetKind;
  amount: number;
  date: string | null;
}

export interface DebtLine {
  debtId: string;
  creditor: string;
  remaining: number;
}

export interface TaxesDue {
  urssaf: number;
  ir: number;
  cfe: number;
  total: number;
}

export interface BalancesInput {
  accounts: Account[];
  balances: BalanceSnapshot[];
  transactions: Transaction[];
  lookup: RateLookup;
}

export interface NetWorthInput extends BalancesInput {
  asOf: string;
  assets: Asset[];
  debts: NetWorthDebt[];
  taxesDue: TaxesDue;
}

export interface NetWorth {
  asOf: string;
  accounts: AccountLine[];
  accountsTotal: number;
  assets: AssetLine[];
  assetsTotal: number;
  debts: DebtLine[];
  debtsTotal: number;
  taxesDue: TaxesDue;
  total: number;
  missingAccounts: number;
}

export interface CurveInput extends BalancesInput {
  asOf: string;
  assets: Asset[];
  debts: NetWorthDebt[];
  maxMonths?: number;
}

export interface CurvePoint {
  month: string;
  date: string;
  accounts: number;
  assets: number;
  debts: number;
  total: number;
  missingAccounts: number;
}
