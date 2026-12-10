import type { AccountLine, BalancesInput } from "./networth.types";
import { accountBalance } from "../statements/balance";
import { toEur } from "../fx/convert";
import { fromCents, toCents } from "../caisses/cents";

export function accountLines({ accounts, balances, transactions, lookup, asOf }: BalancesInput & { asOf: string }): AccountLine[] {
  return accounts.map((account) => {
    const base = {
      accountId: account.id, bank: account.bank, label: account.label,
      scope: account.scope, kind: account.kind, currency: account.currency,
    };
    const balance = accountBalance(account, balances, transactions, asOf);
    if (!balance) return { ...base, amount: null, date: null, eur: null, status: "missing_balance" as const };
    const raw = account.currency === "EUR" ? balance.amount : toEur(balance.amount, account.currency, balance.date, lookup);
    if (raw === null) return { ...base, amount: balance.amount, date: balance.date, eur: null, status: "missing_rate" as const };
    return { ...base, amount: balance.amount, date: balance.date, eur: fromCents(toCents(raw)), status: "ok" as const };
  });
}

export function sumAccountLines(lines: AccountLine[]): { total: number; missing: number } {
  let cents = 0;
  let missing = 0;
  for (const line of lines) {
    if (line.eur === null) missing += 1;
    else cents += toCents(line.eur);
  }
  return { total: fromCents(cents), missing };
}
