import { Button } from "../../../../components/Button";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../../donnees/format";
import type { RepaymentSuggestionsProps } from "./RepaymentSuggestions.types";
import styles from "./RepaymentSuggestions.module.css";

export function RepaymentSuggestions({ items, onConfirm }: RepaymentSuggestionsProps) {
  if (items.length === 0) return null;
  return (
    <div className={styles.wrap}>
      <h3 className={styles.title}>Remboursements détectés</h3>
      {items.map(({ suggestion, label }) => (
        <article key={suggestion.id} className={styles.item} data-testid="repayment-suggestion">
          <div className={styles.text}>
            <strong className={styles.label}>{label}</strong>
            <span className={styles.sub}>{formatDay(suggestion.date)}</span>
            <span className={`${styles.amount} num`}>{formatAmount(suggestion.amount, "EUR")}</span>
          </div>
          <Button variant="primary" aria-label={`Confirmer le remboursement ${label}`} onClick={() => onConfirm(suggestion)}>Confirmer</Button>
        </article>
      ))}
    </div>
  );
}
