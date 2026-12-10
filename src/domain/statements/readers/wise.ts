import { cleanLabel, parseAmount, parseDate } from "../text";
import { cell, columnIndex, hasColumn } from "./columns";
import { collectRecords } from "./collect";
import { toCurrency } from "./currency";
import type { CsvReader, CsvTable, RecordOutcome } from "./readers.types";

const DATE = ["date", "date time"];
const AMOUNT = ["amount", "montant"];
const CURRENCY = ["currency", "devise"];
const DESCRIPTION = ["description"];
const REFERENCE = ["payment reference", "reference"];
const BALANCE = ["running balance", "solde"];
const PAYER = ["payer name"];
const PAYEE = ["payee name"];
const MERCHANT = ["merchant"];

function matches(norm: string[]): boolean {
  if (hasColumn(norm, ["transferwise id"])) return true;
  return hasColumn(norm, ["running balance"]) && hasColumn(norm, ["payment reference"]);
}

function read(table: CsvTable) {
  const at = (names: string[]) => columnIndex(table.norm, names);
  const index = {
    date: at(DATE),
    amount: at(AMOUNT),
    currency: at(CURRENCY),
    description: at(DESCRIPTION),
    reference: at(REFERENCE),
    balance: at(BALANCE),
    payer: at(PAYER),
    payee: at(PAYEE),
    merchant: at(MERCHANT),
  };
  return collectRecords(table, (record): RecordOutcome => {
    const date = parseDate(cell(record, index.date), "DD-MM-YYYY");
    const amount = parseAmount(cell(record, index.amount), ".");
    if (!date || amount === null) return { kind: "unreadable" };
    const code = cell(record, index.currency);
    const currency = toCurrency(code);
    if (!currency) return { kind: "unsupported", code: code.toUpperCase() };
    const description = cell(record, index.description);
    const reference = cell(record, index.reference);
    const party = amount > 0 ? cell(record, index.payer) : cell(record, index.payee);
    const counterparty = party || cell(record, index.merchant) || null;
    const rawLabel = cleanLabel(reference && !description.includes(reference) ? `${description} ${reference}` : description);
    return {
      kind: "row",
      row: {
        date,
        amount,
        currency,
        rawLabel,
        counterparty: counterparty ? cleanLabel(counterparty) : null,
        balanceAfter: parseAmount(cell(record, index.balance), "."),
      },
    };
  });
}

export const wiseReader: CsvReader = { id: "wise", bank: "Wise", matches, read };
