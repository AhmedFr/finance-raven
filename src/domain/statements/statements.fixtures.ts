import type { Currency } from "../model.types";
import type { Account, ParsedRow, Transaction } from "./statements.types";

let seq = 0;

export function makeAccount(overrides: Partial<Account> = {}): Account {
  seq += 1;
  return { id: `acc${seq}`, bank: "Banque Test", label: "Compte test", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null, ...overrides };
}

export function makeRow(overrides: Partial<ParsedRow> = {}): ParsedRow {
  return { date: "2026-11-03", amount: -8, currency: "EUR", rawLabel: "Hébergement web", counterparty: null, balanceAfter: null, ...overrides };
}

export function makeTransaction(overrides: Partial<Transaction> = {}): Transaction {
  seq += 1;
  const currency: Currency = overrides.currency ?? "EUR";
  return {
    id: `tx${seq}`,
    accountId: "acc1",
    statementId: null,
    date: "2026-11-03",
    amount: -8,
    currency,
    rawLabel: "Libellé",
    counterparty: null,
    fingerprint: `fp${seq}`,
    categoryId: null,
    categoryRuleId: null,
    transferPairId: null,
    entryId: null,
    taxPaymentRef: null,
    expenseRef: null,
    ...overrides,
  };
}

export function idSequence(prefix = "id"): () => string {
  let n = 0;
  return () => {
    n += 1;
    return `${prefix}${n}`;
  };
}
