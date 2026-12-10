import type { Currency } from "../../model.types";
import type { EndBalance, ParsedRow, ReadResult, ReaderId } from "../statements.types";
import { SAMPLE_SIZE } from "./sniffCsv";
import type { RowsDraft } from "./readers.types";

export interface FailureContext {
  headers: string[];
  sample: string[][];
}

const NO_CONTEXT: FailureContext = { headers: [], sample: [] };

export function chronological(rows: ParsedRow[]): ParsedRow[] {
  const descending = rows.length > 1 && rows[0].date > rows[rows.length - 1].date;
  const ordered = descending ? [...rows].reverse() : [...rows];
  return ordered.sort((a, b) => a.date.localeCompare(b.date));
}

export function endBalancesOf(rows: ParsedRow[]): Partial<Record<Currency, EndBalance>> {
  const balances: Partial<Record<Currency, EndBalance>> = {};
  for (const row of rows) {
    if (row.balanceAfter !== null) balances[row.currency] = { date: row.date, amount: row.balanceAfter };
  }
  return balances;
}

export function finalize(
  readerId: ReaderId,
  bank: string,
  draft: RowsDraft,
  context: FailureContext = NO_CONTEXT,
): ReadResult {
  if (draft.rows.length === 0) {
    const onlyUnsupported = draft.unsupported > 0;
    return {
      ok: false,
      reason: onlyUnsupported ? "unsupported_currency" : "empty",
      message: onlyUnsupported
        ? "Aucune ligne dans une devise prise en charge (EUR, USD, GBP, CHF)."
        : "Aucune transaction lisible dans ce fichier.",
      headers: context.headers,
      sample: context.sample.slice(0, SAMPLE_SIZE),
    };
  }
  const rows = chronological(draft.rows);
  return {
    ok: true,
    readerId,
    bank,
    rows,
    endBalances: draft.endBalances ?? endBalancesOf(rows),
    periodStart: draft.periodStart ?? rows[0].date,
    periodEnd: draft.periodEnd ?? rows[rows.length - 1].date,
    warnings: draft.warnings,
  };
}
