import { Pencil } from "lucide-react";
import { formatAmount } from "../../../donnees/format";
import type { CategoryRowProps } from "./CategoryRow.types";
import styles from "./CategoryRow.module.css";

export function CategoryRow({ category, onOpen }: CategoryRowProps) {
  const { label, monthlyTarget } = category;
  return (
    <li className={styles.row} data-testid="category-row">
      <div className={styles.text}>
        <strong className={styles.label}>{label}</strong>
        <span className={`${styles.target} num`}>{monthlyTarget == null ? "Sans objectif" : `Objectif ${formatAmount(monthlyTarget, "EUR")}`}</span>
      </div>
      <button type="button" className={styles.edit} aria-label={`Modifier ${label}`} onClick={onOpen}>
        <Pencil size={18} aria-hidden="true" />
      </button>
    </li>
  );
}
