import type { Currency } from "../../model.types";
import { cleanLabel, parseOfx } from "../text";
import type { OfxStatement, OfxTransaction } from "../text";
import type { EndBalance, ParsedRow, ReaderId } from "../statements.types";
import { emptyDraft, unreadableWarning, unsupportedWarning } from "./collect";
import { toCurrency } from "./currency";
import type { RowsDraft } from "./readers.types";

export const LCL_BANK_ID = "30002";

export interface OfxRead {
  readerId: ReaderId;
  bank: string;
  draft: RowsDraft;
}

function labelOf(tx: OfxTransaction): string {
  const name = cleanLabel(tx.name);
  const memo = cleanLabel(tx.memo);
  if (name && memo && !name.includes(memo)) return `${name} ${memo}`;
  return name || memo;
}

function earliest(values: (string | null)[]): string | null {
  const dates = values.filter((value): value is string => value !== null).sort();
  return dates[0] ?? null;
}

function latest(values: (string | null)[]): string | null {
  const dates = values.filter((value): value is string => value !== null).sort();
  return dates[dates.length - 1] ?? null;
}

function identify(statements: OfxStatement[], org: string | null): Pick<OfxRead, "readerId" | "bank"> {
  if (statements.some((statement) => statement.bankId === LCL_BANK_ID)) {
    return { readerId: "lcl-ofx", bank: "LCL" };
  }
  return { readerId: "ofx", bank: org ?? "OFX" };
}

export function readOfx(text: string): OfxRead | null {
  const doc = parseOfx(text);
  if (doc.statements.length === 0) return null;
  const draft = emptyDraft();
  const unsupported = new Map<string, number>();
  const endBalances: Partial<Record<Currency, EndBalance>> = {};

  for (const statement of doc.statements) {
    const code = statement.currency ?? "EUR";
    const currency = toCurrency(code);
    if (!currency) {
      unsupported.set(code, (unsupported.get(code) ?? 0) + statement.transactions.length);
      draft.unsupported += statement.transactions.length;
      continue;
    }
    for (const tx of statement.transactions) {
      const row: ParsedRow = {
        date: tx.date,
        amount: tx.amount,
        currency,
        rawLabel: labelOf(tx),
        counterparty: null,
        balanceAfter: null,
      };
      draft.rows.push(row);
    }
    if (statement.ledger) {
      const date = statement.ledger.date ?? statement.periodEnd ?? latest(statement.transactions.map((tx) => tx.date));
      if (date) endBalances[currency] = { date, amount: statement.ledger.amount };
    }
  }
  for (const [code, count] of unsupported) {
    if (count > 0) draft.warnings.push(unsupportedWarning(code, count));
  }
  if (doc.skipped > 0) draft.warnings.push(unreadableWarning(doc.skipped));
  draft.endBalances = endBalances;
  draft.periodStart = earliest(doc.statements.map((statement) => statement.periodStart));
  draft.periodEnd = latest(doc.statements.map((statement) => statement.periodEnd));
  return { ...identify(doc.statements, doc.org), draft };
}
