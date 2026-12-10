import { cleanLabel, normalizeHeader, parseAmount, parseDate } from "../text";
import { cell, columnIndex, hasColumn } from "./columns";
import { collectRecords } from "./collect";
import { toCurrency } from "./currency";
import type { CsvReader, CsvTable, RecordOutcome } from "./readers.types";

const COMPLETED_DATE = ["completed date", "date de fin", "date d'execution"];
const STARTED_DATE = ["started date", "date de debut"];
const DESCRIPTION = ["description"];
const AMOUNT = ["amount", "montant"];
const FEE = ["fee", "frais"];
const CURRENCY = ["currency", "devise"];
const STATE = ["state", "etat", "statut"];
const BALANCE = ["balance", "solde"];
const DONE_STATES = new Set(["completed", "termine", "complete", "effectue"]);

function matches(norm: string[]): boolean {
  return hasColumn(norm, COMPLETED_DATE) && hasColumn(norm, STATE) && hasColumn(norm, FEE);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function read(table: CsvTable) {
  const at = (names: string[]) => columnIndex(table.norm, names);
  const index = {
    completed: at(COMPLETED_DATE),
    started: at(STARTED_DATE),
    description: at(DESCRIPTION),
    amount: at(AMOUNT),
    fee: at(FEE),
    currency: at(CURRENCY),
    state: at(STATE),
    balance: at(BALANCE),
  };
  return collectRecords(table, (record): RecordOutcome => {
    if (!DONE_STATES.has(normalizeHeader(cell(record, index.state)))) return { kind: "ignored" };
    const dateText = cell(record, index.completed) || cell(record, index.started);
    const date = parseDate(dateText, "YYYY-MM-DD");
    const amount = parseAmount(cell(record, index.amount), ".");
    if (!date || amount === null) return { kind: "unreadable" };
    const code = cell(record, index.currency);
    const currency = toCurrency(code);
    if (!currency) return { kind: "unsupported", code: code.toUpperCase() };
    const fee = parseAmount(cell(record, index.fee), ".") ?? 0;
    return {
      kind: "row",
      row: {
        date,
        amount: round2(amount - fee),
        currency,
        rawLabel: cleanLabel(cell(record, index.description)),
        counterparty: null,
        balanceAfter: parseAmount(cell(record, index.balance), "."),
      },
    };
  });
}

export const revolutReader: CsvReader = { id: "revolut", bank: "Revolut", matches, read };
