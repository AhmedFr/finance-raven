import { Trash2 } from "lucide-react";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../../donnees/format";
import type { RepaymentListProps } from "./RepaymentList.types";
import styles from "./RepaymentList.module.css";

export function RepaymentList({ repayments, onRemove }: RepaymentListProps) {
  if (repayments.length === 0) return <p className={styles.empty}>Aucun remboursement enregistré.</p>;
  const sorted = [...repayments].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  return (
    <ul className={styles.list} aria-label="Remboursements">
      {sorted.map((r) => (
        <li key={r.id} className={styles.item} data-testid="repayment-row">
          <span>{formatDay(r.date)}</span>
          <span className={`${styles.amount} num`}>{formatAmount(r.amount, "EUR")}</span>
          <button type="button" className={styles.remove} aria-label={`Supprimer le remboursement du ${formatDay(r.date)}`} onClick={() => onRemove(r.id)}>
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
