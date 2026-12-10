import { cleanLabel, parseAmount, parseDateAny } from "../text";
import { cell, columnIndex, decimalFor } from "./columns";
import { collectRecords } from "./collect";
import { toCurrency } from "./currency";
import type { CsvTable, RecordOutcome } from "./readers.types";

export interface SimpleCsvColumns {
  date: string[];
  amount: string[];
  label: string[];
  balance: string[];
  currency: string[];
}

export function readSimpleCsv(table: CsvTable, columns: SimpleCsvColumns) {
  const at = (names: string[]) => columnIndex(table.norm, names);
  const index = {
    date: at(columns.date),
    amount: at(columns.amount),
    label: at(columns.label),
    balance: at(columns.balance),
    currency: at(columns.currency),
  };
  const decimal = decimalFor(table);
  return collectRecords(table, (record): RecordOutcome => {
    const date = parseDateAny(cell(record, index.date));
    const amount = parseAmount(cell(record, index.amount), decimal);
    if (!date || amount === null) return { kind: "unreadable" };
    const code = cell(record, index.currency);
    const currency = code ? toCurrency(code) : "EUR";
    if (!currency) return { kind: "unsupported", code: code.toUpperCase() };
    return {
      kind: "row",
      row: {
        date,
        amount,
        currency,
        rawLabel: cleanLabel(cell(record, index.label)),
        counterparty: null,
        balanceAfter: parseAmount(cell(record, index.balance), decimal),
      },
    };
  });
}
