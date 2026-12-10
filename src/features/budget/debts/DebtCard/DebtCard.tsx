import { Pencil } from "lucide-react";
import { formatAmount } from "../../../donnees/format";
import { RepaymentForm } from "../RepaymentForm";
import { RepaymentList } from "../RepaymentList";
import { RepaymentSuggestions } from "../RepaymentSuggestions";
import type { DebtCardProps } from "./DebtCard.types";
import { projectionText } from "./projectionText";
import styles from "./DebtCard.module.css";

export function DebtCard({ debt, summary, suggestions, today, onEdit, onAddRepayment, onRemoveRepayment, onConfirmSuggestion }: DebtCardProps) {
  const pct = Math.round(Math.max(0, Math.min(1, summary.progress)) * 100);
  return (
    <article className={styles.card} aria-label={debt.creditor} data-testid="debt-card">
      <header className={styles.header}>
        <div className={styles.titles}>
          <h2 className={styles.creditor}>{debt.creditor}</h2>
          <span className={`${styles.sub} num`}>{`Montant ${formatAmount(debt.amount, "EUR")}`}</span>
        </div>
        <button type="button" className={styles.edit} aria-label={`Modifier ${debt.creditor}`} onClick={onEdit}>
          <Pencil size={18} aria-hidden="true" />
        </button>
      </header>
      <p className={`${styles.remaining} num`} data-testid="debt-remaining">{`Reste ${formatAmount(summary.remaining, "EUR")}`}</p>
      <div className={styles.bar} role="progressbar" aria-label="Progression du remboursement" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <span className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
      <div className={styles.meta}>
        <span className="num">{`Remboursé ${formatAmount(summary.repaid, "EUR")}`}</span>
        <span data-testid="debt-projection">{projectionText(summary)}</span>
      </div>
      <RepaymentSuggestions items={suggestions} onConfirm={onConfirmSuggestion} />
      <RepaymentList repayments={debt.repayments} onRemove={onRemoveRepayment} />
      <RepaymentForm defaultDate={today} onSubmit={onAddRepayment} />
    </article>
  );
}
