import { toCsv } from "../../lib/csv";
import type { CsvCell } from "../../lib/csv";
import type { LedgerRow } from "./control.types";
import { LEDGER_HEADERS } from "./control.constants";

export function ledgerCsv(rows: LedgerRow[]): string {
  const lines: CsvCell[][] = [[...LEDGER_HEADERS]];
  for (const r of rows) lines.push([r.date, r.client, r.nature, r.amountEur, r.paymentMethod, r.reference, r.originalAmount, r.currency]);
  return toCsv(lines);
}
