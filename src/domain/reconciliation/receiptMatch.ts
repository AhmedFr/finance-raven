import type { Entry } from "../model.types";
import { daysBetween } from "../dates/dates";
import { profileLookup, withFallback } from "../fx/rateLookup";
import { toEur } from "../fx/convert";
import type { Transaction } from "../statements/statements.types";
import {
  RECEIPT_AMOUNT_WEIGHT, RECEIPT_CROSS_RATIO, RECEIPT_DATE_WEIGHT, RECEIPT_DAYS_AFTER, RECEIPT_DAYS_BEFORE,
  RECEIPT_MIN_TOLERANCE, RECEIPT_NAME_WEIGHT, RECEIPT_RATIO_TOLERANCE,
} from "./reconciliation.constants";
import { declaredEur } from "./receiptEur";
import { mentionsSource } from "./sourceGuess";
import type { ReceiptSuggestion, ReconciliationInput } from "./reconciliation.types";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function amountScore(tx: Transaction, entry: Entry, input: ReconciliationInput): number | null {
  if (tx.currency === entry.currency) {
    const tolerance = Math.max(RECEIPT_MIN_TOLERANCE, RECEIPT_RATIO_TOLERANCE * entry.amount);
    const gap = Math.abs(tx.amount - entry.amount);
    return gap <= tolerance ? 1 - gap / tolerance : null;
  }
  const lookup = withFallback(input.rates, profileLookup(input.profile.fxToEur));
  const eurTx = toEur(tx.amount, tx.currency, tx.date, lookup);
  const eurEntry = toEur(entry.amount, entry.currency, tx.date, lookup);
  if (eurTx === null || eurEntry === null || eurEntry <= 0) return null;
  const ratio = Math.abs(eurTx - eurEntry) / eurEntry;
  return ratio <= RECEIPT_CROSS_RATIO ? 1 - ratio / RECEIPT_CROSS_RATIO : null;
}

export function scoreReceipt(tx: Transaction, entry: Entry, input: ReconciliationInput): number | null {
  const gapDays = daysBetween(entry.date, tx.date);
  if (gapDays < -RECEIPT_DAYS_BEFORE || gapDays > RECEIPT_DAYS_AFTER) return null;
  const amount = amountScore(tx, entry, input);
  if (amount === null) return null;
  const window = gapDays < 0 ? RECEIPT_DAYS_BEFORE : RECEIPT_DAYS_AFTER;
  const dateScore = clamp01(1 - Math.abs(gapDays) / window);
  const source = input.sources.find((s) => s.id === entry.sourceId);
  const name = mentionsSource(tx, source) ? 1 : 0;
  return RECEIPT_AMOUNT_WEIGHT * amount + RECEIPT_DATE_WEIGHT * dateScore + RECEIPT_NAME_WEIGHT * name;
}

export function buildReceipt(tx: Transaction, entry: Entry, score: number, ecb: ReconciliationInput["rates"]): ReceiptSuggestion {
  const sameCurrency = tx.currency === entry.currency;
  const amount = sameCurrency ? tx.amount : entry.amount;
  return {
    kind: "receipt",
    id: `receipt:${tx.id}`,
    transactionId: tx.id,
    entryId: entry.id,
    patch: { status: "recu", date: tx.date, amount, eurReceived: declaredEur(amount, entry.currency, tx.date, ecb) },
    score,
  };
}
