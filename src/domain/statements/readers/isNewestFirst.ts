import type { ParsedRow } from "../statements.types";

const cents = (value: number) => Math.round(value * 100);

function byDate(rows: ParsedRow[]): boolean | null {
  for (let i = 0; i + 1 < rows.length; i += 1) {
    if (rows[i].date !== rows[i + 1].date) return rows[i].date > rows[i + 1].date;
  }
  return null;
}

function byBalance(rows: ParsedRow[]): boolean {
  for (let i = 0; i + 1 < rows.length; i += 1) {
    const current = rows[i];
    const next = rows[i + 1];
    if (current.balanceAfter === null || next.balanceAfter === null) continue;
    if (cents(current.balanceAfter) === cents(next.balanceAfter + current.amount)) return true;
    if (cents(next.balanceAfter) === cents(current.balanceAfter + next.amount)) return false;
  }
  return false;
}

export function isNewestFirst(rows: ParsedRow[]): boolean {
  return byDate(rows) ?? byBalance(rows);
}
