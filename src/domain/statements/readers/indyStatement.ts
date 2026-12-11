import type { Currency } from "../../model.types";
import type { ParsedRow } from "../statements.types";
import { cleanLabel, normalizeHeader, parseAmount, parseDateAny } from "../text";
import { emptyDraft, unreadableWarning, unsupportedWarning } from "./collect";
import { toCurrency } from "./currency";
import type { CsvTable, RowsDraft } from "./readers.types";

const MAX_PREAMBLE_ROWS = 30;
const CREDIT_HEADER = /^credit(?:\s+([a-z]{3}))?$/;
const DEBIT_HEADER = /^debit(?:\s+([a-z]{3}))?$/;
const PREAMBLE_MARKERS = new Set([
  "type de compte",
  "account type",
  "devise du compte",
  "account currency",
  "solde douverture",
  "opening balance",
  "solde de cloture",
  "closing balance",
]);
const BALANCE_MISMATCH_WARNING =
  "Écart entre les opérations lues et le solde de clôture du relevé : vérifie les lignes avant d'importer.";

interface IndyHeaderMatch {
  rowIndex: number;
  dateIndex: number;
  typeIndex: number;
  descriptionIndex: number;
  creditIndex: number;
  debitIndex: number;
  headerCurrency: string | null;
}

interface IndyMetadata {
  currencyCode: string | null;
  openingBalance: number | null;
  closingBalance: number | null;
  periodStart: string | null;
  periodEnd: string | null;
}

function parseIndyAmount(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const decimal =
    trimmed.includes(",") && (!trimmed.includes(".") || trimmed.lastIndexOf(",") > trimmed.lastIndexOf("."))
      ? ","
      : ".";
  return parseAmount(trimmed, decimal);
}

export function findIndyStatementHeader(table: CsvTable): IndyHeaderMatch | null {
  const limit = Math.min(table.records.length, MAX_PREAMBLE_ROWS);
  let hasPreambleMarker = false;

  for (let rowIndex = 0; rowIndex < limit; rowIndex += 1) {
    const cells = table.records[rowIndex];
    const norm = cells.map(normalizeHeader);
    if (norm[0] && PREAMBLE_MARKERS.has(norm[0])) hasPreambleMarker = true;

    const dateIndex = norm.indexOf("date");
    const typeIndex = norm.indexOf("type");
    const descriptionIndex = norm.indexOf("description");
    let creditIndex = -1;
    let debitIndex = -1;
    let headerCurrency: string | null = null;

    for (let i = 0; i < norm.length; i += 1) {
      const creditMatch = CREDIT_HEADER.exec(norm[i]);
      if (creditMatch && creditIndex === -1) {
        creditIndex = i;
        if (creditMatch[1]) headerCurrency = creditMatch[1].toUpperCase();
      }
      const debitMatch = DEBIT_HEADER.exec(norm[i]);
      if (debitMatch && debitIndex === -1) {
        debitIndex = i;
        if (debitMatch[1] && !headerCurrency) headerCurrency = debitMatch[1].toUpperCase();
      }
    }

    if (dateIndex !== -1 && typeIndex !== -1 && descriptionIndex !== -1 && creditIndex !== -1 && debitIndex !== -1) {
      if (rowIndex === 0 || hasPreambleMarker || headerCurrency !== null) {
        return { rowIndex, dateIndex, typeIndex, descriptionIndex, creditIndex, debitIndex, headerCurrency };
      }
    }
  }
  return null;
}

function extractMetadata(records: string[][], endRow: number): IndyMetadata {
  const meta: IndyMetadata = {
    currencyCode: null,
    openingBalance: null,
    closingBalance: null,
    periodStart: null,
    periodEnd: null,
  };
  for (let i = 0; i < endRow; i += 1) {
    const key = normalizeHeader(records[i][0] ?? "");
    const val = (records[i][1] ?? "").trim();
    if (!key || !val) continue;
    if (key === "devise du compte" || key === "account currency") meta.currencyCode = val.toUpperCase();
    else if (key === "solde douverture" || key === "opening balance") meta.openingBalance = parseIndyAmount(val);
    else if (key === "solde de cloture" || key === "closing balance") meta.closingBalance = parseIndyAmount(val);
    else if (key === "du" || key === "from") meta.periodStart = parseDateAny(val);
    else if (key === "au" || key === "to") meta.periodEnd = parseDateAny(val);
  }
  return meta;
}

export function readIndyStatement(table: CsvTable, match: IndyHeaderMatch): RowsDraft {
  const draft = emptyDraft();
  const meta = extractMetadata(table.records, match.rowIndex);
  const rawCode = meta.currencyCode ?? match.headerCurrency ?? "EUR";
  const currency: Currency | null = toCurrency(rawCode);
  let unreadable = 0;

  for (const record of table.records.slice(match.rowIndex + 1)) {
    if (record.every((cell) => cell.trim() === "")) continue;
    if (!currency) {
      draft.unsupported += 1;
      continue;
    }
    const date = parseDateAny(record[match.dateIndex] ?? "");
    const credit = parseIndyAmount(record[match.creditIndex] ?? "");
    const debit = parseIndyAmount(record[match.debitIndex] ?? "");
    const amount =
      credit !== null && credit !== 0
        ? Math.abs(credit)
        : debit !== null && debit !== 0
          ? -Math.abs(debit)
          : credit === 0 || debit === 0
            ? 0
            : null;
    if (!date || amount === null) {
      unreadable += 1;
      continue;
    }
    const description = cleanLabel(record[match.descriptionIndex] ?? "");
    const typeLabel = cleanLabel(record[match.typeIndex] ?? "");
    const row: ParsedRow = {
      date,
      amount: Math.round(amount * 100) / 100,
      currency,
      rawLabel: description || typeLabel || "Opération Indy",
      counterparty: null,
      balanceAfter: null,
    };
    draft.rows.push(row);
  }

  if (!currency && draft.unsupported > 0) draft.warnings.push(unsupportedWarning(rawCode, draft.unsupported));
  if (unreadable > 0) draft.warnings.push(unreadableWarning(unreadable));

  draft.periodStart = meta.periodStart;
  draft.periodEnd = meta.periodEnd;

  if (currency && meta.closingBalance !== null) {
    const endDate = meta.periodEnd ?? draft.rows[draft.rows.length - 1]?.date ?? null;
    if (endDate) draft.endBalances = { [currency]: { date: endDate, amount: meta.closingBalance } };
  }

  if (meta.openingBalance !== null && meta.closingBalance !== null && draft.rows.length > 0) {
    const deltaCents = draft.rows.reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
    const expectedCents = Math.round(meta.openingBalance * 100) + deltaCents;
    const actualCents = Math.round(meta.closingBalance * 100);
    if (Math.abs(expectedCents - actualCents) > 1) draft.warnings.push(BALANCE_MISMATCH_WARNING);
  }

  return draft;
}
