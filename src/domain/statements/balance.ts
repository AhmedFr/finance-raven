import type { Account, AccountBalance, BalanceSnapshot, Statement, Transaction } from "./statements.types";

const cents = (x: number) => Math.round(x * 100) / 100;

function sumAfter(transactions: Transaction[], accountId: string, from: string, fromInclusive: boolean, asOf: string | undefined) {
  let total = 0;
  let last: string | null = null;
  for (const t of transactions) {
    if (t.accountId !== accountId) continue;
    if (fromInclusive ? t.date < from : t.date <= from) continue;
    if (asOf !== undefined && t.date > asOf) continue;
    total += t.amount;
    if (last === null || t.date > last) last = t.date;
  }
  return { total, last };
}

export function accountBalance(account: Account, balances: BalanceSnapshot[], transactions: Transaction[], asOf?: string): AccountBalance | null {
  const snapshot = balances
    .filter((b) => b.accountId === account.id && (asOf === undefined || b.date <= asOf))
    .reduce<BalanceSnapshot | undefined>((best, b) => (best === undefined || b.date >= best.date ? b : best), undefined);
  if (snapshot) {
    const { total, last } = sumAfter(transactions, account.id, snapshot.date, false, asOf);
    return { amount: cents(snapshot.amount + total), date: last ?? snapshot.date, source: "releve" };
  }
  const opening = account.openingBalance;
  if (!opening || (asOf !== undefined && opening.date > asOf)) return null;
  const { total, last } = sumAfter(transactions, account.id, opening.date, true, asOf);
  return { amount: cents(opening.amount + total), date: last ?? opening.date, source: "calcul" };
}

export function lastStatementDate(accountId: string, statements: Statement[]): string | null {
  let latest: string | null = null;
  for (const s of statements) if (s.accountId === accountId && (latest === null || s.periodEnd > latest)) latest = s.periodEnd;
  return latest;
}
