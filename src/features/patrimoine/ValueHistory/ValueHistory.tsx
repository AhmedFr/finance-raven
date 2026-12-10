import { Trash2 } from "lucide-react";
import { formatDay } from "../../../domain/format/format";
import { formatAmount } from "../money";
import type { ValueHistoryProps } from "./ValueHistory.types";
import styles from "./ValueHistory.module.css";

export function ValueHistory({ values, onRemove }: ValueHistoryProps) {
  const sorted = [...values].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <ul className={styles.list} aria-label="Historique des valeurs">
      {sorted.map((v) => (
        <li key={v.id} className={styles.item}>
          <span className={styles.date}>{formatDay(v.date)}</span>
          <span className={styles.amount}>{formatAmount(v.amount)}</span>
          <button
            type="button"
            className={styles.remove}
            aria-label={`Supprimer la valeur du ${formatDay(v.date)}`}
            disabled={values.length <= 1}
            onClick={() => onRemove(v.id)}
          >
            <Trash2 size={18} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}
