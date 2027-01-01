import { cx } from "../../../../lib/cx";
import { SIM_FR as T } from "../simulator.constants";
import { ComparisonRowView } from "./ComparisonRowView";
import type { StatusComparisonProps } from "./StatusComparison.types";
import styles from "./StatusComparison.module.css";

export function StatusComparison({ rows, year }: StatusComparisonProps) {
  return (
    <section className={styles.section} aria-label={T.compareTitle}>
      <h3 className={styles.title}>{T.compareTitle}</h3>
      <table className={styles.table}>
        <thead className={styles.header}>
          <tr>
            {[T.choice, T.perYear, T.perMonth, T.difference, T.compareQuarters].map((label, index) => (
              <th key={label} scope="col" className={cx(index > 0 && styles.figureHeader)}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => <ComparisonRowView key={row.id} row={row} year={year} />)}
        </tbody>
      </table>
    </section>
  );
}
