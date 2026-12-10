import { daysBetween, parseIso } from "../dates/dates";
import { activePrice } from "../expenses/prices";
import { purchaseEur } from "../expenses/purchases";
import { amountToEur } from "../expenses/toEur";
import type { Purchase, Subscription, SubscriptionPrice } from "../expenses/expenses.types";
import { monthOf } from "../budget/months";
import { matchText } from "../budget/matchText";
import type { Transaction } from "../statements/statements.types";
import { amountCloseness, sameAmount } from "./amountCloseness";
import { linkCandidates } from "./candidates";
import type { ExpenseLinkInput, ExpenseLinkKind, ExpenseLinkSuggestion } from "./expenseLinks.types";
import { labelSimilarity } from "./labelSimilarity";
import { linkedPurchaseIds, linkedSubscriptionMonths, withoutDanglingRefs } from "./links";

const WINDOW_BEFORE = -3;
const WINDOW_AFTER = 10;
const MIN_SUBSCRIPTION_SIMILARITY = 0.5;

interface Pair extends ExpenseLinkSuggestion {
  slot: string;
}

const pair = (kind: ExpenseLinkKind, tx: Transaction, targetId: string, targetLabel: string, score: number, slot: string): Pair => ({
  id: `${kind}:${tx.id}:${targetId}`,
  kind,
  transactionId: tx.id,
  targetId,
  targetLabel,
  month: monthOf(tx.date),
  score,
  slot,
});

function purchasePair(tx: Transaction, p: Purchase, input: ExpenseLinkInput): Pair | null {
  const gap = daysBetween(p.date, tx.date);
  if (gap < WINDOW_BEFORE || gap > WINDOW_AFTER) return null;
  const amount = amountCloseness(tx, { amount: p.amount, currency: p.currency, eur: purchaseEur(p, input.fx) }, input.lookup);
  if (amount === null) return null;
  const date = Math.max(0, 1 - Math.abs(gap) / WINDOW_AFTER);
  return pair("purchase", tx, p.id, p.label, amount + date + labelSimilarity(p.label, matchText(tx)), `purchase:${p.id}`);
}

const DAYS_IN_BILLING_CYCLE = 30;
const HALF_CYCLE = 15;

function billingDayCloseness(price: SubscriptionPrice, date: string): number {
  const diff = Math.abs(parseIso(price.from).d - parseIso(date).d);
  return Math.max(0, 1 - Math.min(diff, DAYS_IN_BILLING_CYCLE - diff) / HALF_CYCLE);
}

function subscriptionPair(tx: Transaction, sub: Subscription, input: ExpenseLinkInput): Pair | null {
  const price = activePrice(sub, tx.date);
  if (!price) return null;
  const target = { amount: price.amount, currency: price.currency, eur: amountToEur(price.amount, price.currency, input.fx) };
  const amount = amountCloseness(tx, target, input.lookup);
  if (amount === null) return null;
  const similarity = labelSimilarity(sub.label, matchText(tx));
  if (similarity < MIN_SUBSCRIPTION_SIMILARITY && !sameAmount(tx, target)) return null;
  return pair("subscription", tx, sub.id, sub.label, amount + billingDayCloseness(price, tx.date) + similarity, `subscription:${sub.id}:${monthOf(tx.date)}`);
}

export function suggestExpenseLinks(input: ExpenseLinkInput): ExpenseLinkSuggestion[] {
  const transactions = withoutDanglingRefs(input.transactions, input.expenses);
  const takenPurchases = linkedPurchaseIds(transactions);
  const takenMonths = linkedSubscriptionMonths(transactions);
  const purchases = input.expenses.purchases.filter((p) => !takenPurchases.has(p.id));
  const pairs: Pair[] = [];
  for (const tx of linkCandidates(transactions, input.excludedTransactionIds)) {
    for (const p of purchases) {
      const found = purchasePair(tx, p, input);
      if (found) pairs.push(found);
    }
    for (const s of input.expenses.subscriptions) {
      if (takenMonths.has(`${s.id}:${monthOf(tx.date)}`)) continue;
      const found = subscriptionPair(tx, s, input);
      if (found) pairs.push(found);
    }
  }
  pairs.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  const usedTx = new Set<string>();
  const usedSlots = new Set<string>();
  const out: ExpenseLinkSuggestion[] = [];
  for (const { slot, ...suggestion } of pairs) {
    if (usedTx.has(suggestion.transactionId) || usedSlots.has(slot)) continue;
    usedTx.add(suggestion.transactionId);
    usedSlots.add(slot);
    out.push(suggestion);
  }
  return out;
}
