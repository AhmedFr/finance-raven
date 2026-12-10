import { Button } from "../../../../components/Button";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../../donnees/format";
import type { ExpenseLinkCardProps } from "./ExpenseLinkCard.types";
import styles from "./ExpenseLinkCard.module.css";

export function ExpenseLinkCard({ suggestion, transaction: t, monthText, busy = false, onConfirm }: ExpenseLinkCardProps) {
  const target = suggestion.kind === "subscription" ? `Abonnement ${suggestion.targetLabel} (${monthText})` : `Achat ${suggestion.targetLabel}`;
  return (
    <article className={styles.card} data-testid="expense-link-suggestion">
      <div className={styles.text}>
        <strong className={styles.title}>{t.counterparty || t.rawLabel}</strong>
        <span className={styles.sub}>{formatDay(t.date)}</span>
        <span className={`${styles.amount} num`}>{formatAmount(t.amount, t.currency)}</span>
        <span className={styles.target}>{target}</span>
      </div>
      <Button variant="primary" disabled={busy} aria-label={`Confirmer le rapprochement avec ${suggestion.targetLabel}`} onClick={onConfirm}>
        Confirmer
      </Button>
    </article>
  );
}
