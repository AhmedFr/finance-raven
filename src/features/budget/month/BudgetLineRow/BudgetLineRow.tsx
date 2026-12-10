import { Gauge } from "../../../../components/Gauge";
import { formatAmount } from "../../../donnees/format";
import type { BudgetLineRowProps } from "./BudgetLineRow.types";
import styles from "./BudgetLineRow.module.css";

export function BudgetLineRow({ line }: BudgetLineRowProps) {
  const averages = [
    line.avg3 === null ? null : `Moyenne 3 mois ${formatAmount(line.avg3, "EUR")}`,
    line.avg12 === null ? null : `Moyenne 12 mois ${formatAmount(line.avg12, "EUR")}`,
  ].filter(Boolean);
  return (
    <article className={styles.line} data-testid="budget-line" aria-label={line.label}>
      <div className={styles.head}>
        <span className={styles.label}>{line.label}</span>
        <strong className={`${styles.actual} num`}>{formatAmount(line.actual, "EUR")}</strong>
      </div>
      {line.target !== null && line.target > 0 && (
        <>
          <Gauge ratio={line.actual / line.target} label={`Avancement ${line.label}`} />
          <span className={styles.sub}>Objectif {formatAmount(line.target, "EUR")}</span>
        </>
      )}
      {averages.length > 0 && <span className={styles.sub}>{averages.join(" · ")}</span>}
    </article>
  );
}
