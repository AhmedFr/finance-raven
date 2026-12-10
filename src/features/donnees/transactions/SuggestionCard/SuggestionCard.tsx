import { useId } from "react";
import { Button } from "../../../../components/Button";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../format";
import type { SuggestionCardProps } from "./SuggestionCard.types";
import styles from "./SuggestionCard.module.css";

export function SuggestionCard({ suggestion, transaction: t, entry, busy = false, onConfirm }: SuggestionCardProps) {
  const titleId = useId();
  const title = suggestion.kind === "receipt" ? `Encaissement prévu : ${entry?.label ?? "encaissement"}` : suggestion.label;
  return (
    <article className={styles.card} data-testid="suggestion">
      <div className={styles.text}>
        <strong id={titleId} className={styles.title}>{title}</strong>
        <span className={styles.sub}>
          {formatDay(t.date)} · {t.counterparty || t.rawLabel}
        </span>
        <span className={`${styles.amount} num`}>{formatAmount(t.amount, t.currency)}</span>
      </div>
      <Button variant="primary" disabled={busy} aria-describedby={titleId} onClick={onConfirm}>Confirmer</Button>
    </article>
  );
}
