import { Trash2 } from "lucide-react";
import { formatDay } from "../../../domain/format/format";
import { cx } from "../../../lib/cx";
import { formatCents } from "../format";
import { ORIGIN_LABELS } from "./AllocationList.constants";
import type { AllocationListProps } from "./AllocationList.types";
import styles from "./AllocationList.module.css";

export function AllocationList({ allocations, onRemove }: AllocationListProps) {
  if (allocations.length === 0) return <p className={styles.empty}>Aucun mouvement pour l'instant.</p>;
  return (
    <ul className={styles.list}>
      {allocations.map((a) => (
        <li key={a.id} className={styles.row} data-testid="allocation-row">
          <div className={styles.text}>
            <span className={styles.origin}>{ORIGIN_LABELS[a.origin]}</span>
            <span className={styles.date}>{formatDay(a.date)}</span>
          </div>
          <span className={cx(styles.amount, a.amount < 0 && styles.negative)}>{formatCents(a.amount)}</span>
          <button type="button" className={styles.remove} aria-label={`Supprimer le mouvement du ${formatDay(a.date)}`} onClick={() => onRemove(a.id)}>
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
