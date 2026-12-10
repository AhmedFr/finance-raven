import { daysBetween, yearOf } from "../dates/dates";
import { createLedger } from "../ledger/ledger";
import { listPeriods } from "../urssaf/urssaf";
import type { UrssafPeriod } from "../urssaf/urssaf.types";
import type { Transaction } from "../statements/statements.types";
import { CFE_PATTERN, INCOME_TAX_PATTERN, URSSAF_DAYS_AFTER, URSSAF_DAYS_BEFORE, URSSAF_PATTERN } from "./reconciliation.constants";
import { transactionText } from "./sourceGuess";
import { taxPaymentLabel } from "./taxPaymentLabel";
import type { ReconciliationInput, TaxPaymentKind, TaxPaymentSuggestion } from "./reconciliation.types";

interface Target {
  paidKind: TaxPaymentKind;
  key: string;
}

function nearestPeriod(tx: Transaction, periods: UrssafPeriod[], paid: Record<string, boolean>): UrssafPeriod | null {
  let best: UrssafPeriod | null = null;
  let bestGap = Infinity;
  for (const p of periods) {
    const offset = daysBetween(tx.date, p.due);
    if (paid[p.key] || offset < -URSSAF_DAYS_BEFORE || offset > URSSAF_DAYS_AFTER) continue;
    if (Math.abs(offset) < bestGap) {
      best = p;
      bestGap = Math.abs(offset);
    }
  }
  return best;
}

function targetOf(tx: Transaction, input: ReconciliationInput, periods: UrssafPeriod[]): Target | null {
  const text = transactionText(tx);
  if (CFE_PATTERN.test(text)) return { paidKind: "cfe", key: String(yearOf(tx.date)) };
  if (URSSAF_PATTERN.test(text)) {
    const period = nearestPeriod(tx, periods, input.paid.urssaf);
    return period ? { paidKind: "urssaf", key: period.key } : null;
  }
  if (INCOME_TAX_PATTERN.test(text)) return { paidKind: "ir", key: String(yearOf(tx.date) - 1) };
  return null;
}

export function suggestTaxPayments(input: ReconciliationInput): TaxPaymentSuggestion[] {
  const periods = listPeriods(createLedger(input.profile, input.entries));
  const taken = new Set<string>();
  const result: TaxPaymentSuggestion[] = [];
  const txs = input.transactions
    .filter((t) => t.amount < 0 && !t.transferPairId && !t.taxPaymentRef)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  for (const tx of txs) {
    const target = targetOf(tx, input, periods);
    if (!target || input.paid[target.paidKind][target.key]) continue;
    const ref = `${target.paidKind}:${target.key}`;
    if (taken.has(ref)) continue;
    taken.add(ref);
    result.push({ kind: "taxPayment", id: `taxPayment:${tx.id}`, transactionId: tx.id, paidKind: target.paidKind, key: target.key, ref, label: taxPaymentLabel(ref) });
  }
  return result;
}
