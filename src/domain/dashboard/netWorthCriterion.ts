import type { NetWorthInput } from "../networth/networth.types";
import { netWorth } from "../networth/netWorth";
import { debtsTotalAt } from "../networth/debts";
import { assetLines, assetsTotal } from "../networth/assetLines";
import { toEur } from "../fx/convert";
import { fromCents, toCents } from "../caisses/cents";
import type { Account, BalanceSnapshot, Transaction } from "../statements/statements.types";

export interface NetWorthCriterion {
  statementBalances: number;
  debts: number;
  taxesDue: number;
  expected: number;
  dashboard: number;
  holds: boolean;
}

function latestSnapshot(account: Account, balances: BalanceSnapshot[], asOf: string): BalanceSnapshot | null {
  let best: BalanceSnapshot | null = null;
  for (const b of balances) {
    if (b.accountId === account.id && b.date <= asOf && (best === null || b.date >= best.date)) best = b;
  }
  return best;
}

function laterTransactions(account: Account, snapshot: BalanceSnapshot, transactions: Transaction[], asOf: string) {
  const later = transactions.filter((t) => t.accountId === account.id && t.date > snapshot.date && t.date <= asOf);
  const sum = later.reduce((acc, t) => acc + toCents(t.amount), 0);
  const lastDate = later.reduce((d, t) => (t.date > d ? t.date : d), snapshot.date);
  return { sum, lastDate };
}

function statementBalancesCents(input: NetWorthInput): number {
  let total = 0;
  for (const account of input.accounts) {
    const snapshot = latestSnapshot(account, input.balances, input.asOf);
    if (!snapshot) continue;
    const { sum, lastDate } = laterTransactions(account, snapshot, input.transactions, input.asOf);
    const native = toCents(snapshot.amount) + sum;
    if (account.currency === "EUR") {
      total += native;
      continue;
    }
    const eur = toEur(fromCents(native), account.currency, lastDate, input.lookup);
    if (eur !== null) total += toCents(eur);
  }
  return total;
}

export function netWorthCriterion(input: NetWorthInput): NetWorthCriterion {
  const statementBalances = statementBalancesCents(input);
  const debts = toCents(debtsTotalAt(input.debts, input.asOf));
  const taxesDue = toCents(input.taxesDue.total);
  const assets = toCents(assetsTotal(assetLines(input.assets, input.asOf)));
  const expected = statementBalances + assets - debts - taxesDue;
  const dashboard = toCents(netWorth(input).total);
  return {
    statementBalances: fromCents(statementBalances),
    debts: fromCents(debts),
    taxesDue: fromCents(taxesDue),
    expected: fromCents(expected),
    dashboard: fromCents(dashboard),
    holds: expected === dashboard,
  };
}
