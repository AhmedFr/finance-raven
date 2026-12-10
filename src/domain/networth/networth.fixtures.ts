import type { Account, BalanceSnapshot, Transaction } from "../statements/statements.types";
import type { Asset } from "../assets/assets.types";
import type { RateLookup } from "../fx/rates.types";
import type { NetWorthDebt, TaxesDue } from "./networth.types";

export const makeAccount = (over: Partial<Account> = {}): Account => ({
  id: "acc", bank: "Banque Test", label: "Compte", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null, ...over,
});

export const makeSnapshot = (over: Partial<BalanceSnapshot> = {}): BalanceSnapshot => ({
  id: "snap", accountId: "acc", statementId: null, date: "2026-11-30", amount: 0, source: "releve", ...over,
});

export const makeTx = (over: Partial<Transaction> = {}): Transaction => ({
  id: "tx", accountId: "acc", statementId: null, date: "2026-12-02", amount: 0, currency: "EUR", rawLabel: "x",
  counterparty: null, fingerprint: "fp", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null, taxPaymentRef: null, expenseRef: null, ...over,
});

export const makeDebt = (over: Partial<NetWorthDebt> = {}): NetWorthDebt => ({
  id: "debt", creditor: "Banque Test", amount: 1000, startDate: "2026-01-01", repayments: [], ...over,
});

export const makeAsset = (over: Partial<Asset> = {}): Asset => ({
  id: "asset", label: "Bien", kind: "autre", valueHistory: [], ...over,
});

export const noTaxes: TaxesDue = { urssaf: 0, ir: 0, cfe: 0, total: 0 };

export const usdRate = (perUsd: number): RateLookup => (currency) => (currency === "EUR" ? 1 : currency === "USD" ? perUsd : null);

export const datedRates: RateLookup = (currency, date) => {
  if (currency === "EUR") return 1;
  if (currency !== "USD") return null;
  return date >= "2026-12-01" ? 0.9 : 0.8;
};
