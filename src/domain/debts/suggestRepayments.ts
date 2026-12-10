import { toEur } from "../fx/convert";
import { matchText } from "../budget/matchText";
import { isFreeOutflow } from "../expenseLinks/candidates";
import { normalizeLabel } from "../statements/normalizeLabel";
import type { Transaction } from "../statements/statements.types";
import { debtRepaid } from "./debtSummary";
import type { Debt, RepaymentInputData, RepaymentSuggestion } from "./debts.types";
import { repaymentTransactionIds } from "./repaymentIds";

const MIN_TOKEN = 3;
const AMOUNT_TOLERANCE = 0.01;

function labelMatches(debt: Debt, text: string): boolean {
  const tokens = normalizeLabel(debt.creditor).split(" ").filter((t) => t.length >= MIN_TOKEN);
  return tokens.length > 0 && tokens.every((t) => text.includes(t));
}

function amountMatches(debt: Debt, eur: number): boolean {
  return debt.schedule !== null && Math.abs(Math.abs(eur) - debt.schedule.monthlyAmount) <= AMOUNT_TOLERANCE * debt.schedule.monthlyAmount + 1e-9;
}

export function suggestRepayments(input: RepaymentInputData): RepaymentSuggestion[] {
  const used = new Set([...input.excludedTransactionIds, ...repaymentTransactionIds(input.debts)]);
  const open = input.debts.filter((d) => debtRepaid(d) < d.amount);
  const pairs: RepaymentSuggestion[] = [];
  const candidates: Transaction[] = input.transactions.filter((tx) => isFreeOutflow(tx) && !used.has(tx.id));
  for (const tx of candidates) {
    const eur = toEur(tx.amount, tx.currency, tx.date, input.lookup);
    if (eur === null) continue;
    const text = matchText(tx);
    for (const debt of open) {
      if (tx.date < debt.startDate) continue;
      const label = labelMatches(debt, text);
      const amount = amountMatches(debt, eur);
      if (!label && !amount) continue;
      pairs.push({
        id: `debt:${tx.id}`,
        debtId: debt.id,
        transactionId: tx.id,
        date: tx.date,
        amount: Math.abs(eur),
        score: 2 * (label ? 1 : 0) + (amount ? 1 : 0),
      });
    }
  }
  pairs.sort((a, b) => b.score - a.score || a.debtId.localeCompare(b.debtId) || a.transactionId.localeCompare(b.transactionId));
  const taken = new Set<string>();
  return pairs.filter((p) => {
    if (taken.has(p.transactionId)) return false;
    taken.add(p.transactionId);
    return true;
  });
}
