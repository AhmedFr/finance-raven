import { cleanLabel, normalizeHeader, parseAmount, parseDate } from "../text";
import type { ColumnMapping } from "../statements.types";
import { cell } from "./columns";
import { collectRecords } from "./collect";
import { toCurrency } from "./currency";
import type { CsvTable, RecordOutcome, RowsDraft } from "./readers.types";

function indexOf(table: CsvTable, name: string | null): number {
  return name ? table.norm.indexOf(normalizeHeader(name)) : -1;
}

export function readWithMapping(table: CsvTable, mapping: ColumnMapping): RowsDraft {
  const { columns, decimal, dateFormat } = mapping;
  const index = {
    date: indexOf(table, columns.date),
    amount: indexOf(table, columns.amount),
    debit: indexOf(table, columns.debit),
    credit: indexOf(table, columns.credit),
    label: indexOf(table, columns.label),
    counterparty: indexOf(table, columns.counterparty),
    balance: indexOf(table, columns.balance),
    currency: indexOf(table, columns.currency),
  };

  const signedAmount = (record: string[]): number | null => {
    if (index.amount >= 0) return parseAmount(cell(record, index.amount), decimal);
    const debit = parseAmount(cell(record, index.debit), decimal);
    const credit = parseAmount(cell(record, index.credit), decimal);
    if (debit !== null && debit !== 0) return -Math.abs(debit);
    if (credit !== null) return Math.abs(credit);
    return debit;
  };

  return collectRecords(table, (record): RecordOutcome => {
    const date = parseDate(cell(record, index.date), dateFormat);
    const amount = signedAmount(record);
    if (!date || amount === null) return { kind: "unreadable" };
    const code = cell(record, index.currency);
    const currency = code ? toCurrency(code) : mapping.defaultCurrency;
    if (!currency) return { kind: "unsupported", code: code.toUpperCase() };
    const counterparty = cleanLabel(cell(record, index.counterparty));
    return {
      kind: "row",
      row: {
        date,
        amount,
        currency,
        rawLabel: cleanLabel(cell(record, index.label)),
        counterparty: counterparty || null,
        balanceAfter: parseAmount(cell(record, index.balance), decimal),
      },
    };
  });
}
