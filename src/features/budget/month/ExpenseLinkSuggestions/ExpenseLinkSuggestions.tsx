import { ExpenseLinkCard } from "../ExpenseLinkCard";
import type { ExpenseLinkSuggestionsProps } from "./ExpenseLinkSuggestions.types";
import styles from "./ExpenseLinkSuggestions.module.css";

export function ExpenseLinkSuggestions({ suggestions, transactions, monthText, confirmingId, onConfirm }: ExpenseLinkSuggestionsProps) {
  const byId = new Map(transactions.map((t) => [t.id, t]));
  const shown = suggestions.filter((s) => byId.has(s.transactionId));
  if (shown.length === 0) return null;
  return (
    <section className={styles.section} aria-label="Rapprochements Dépenses">
      <h2 className={styles.title}>Rapprochements Dépenses</h2>
      {shown.map((s) => (
        <ExpenseLinkCard
          key={s.id}
          suggestion={s}
          transaction={byId.get(s.transactionId)!}
          monthText={monthText}
          busy={confirmingId === s.id}
          onConfirm={() => onConfirm(s)}
        />
      ))}
    </section>
  );
}
