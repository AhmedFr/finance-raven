import type { StatRowsProps } from "./StatRows.types";
import styles from "./StatRows.module.css";

export function StatRows({ rows }: StatRowsProps) {
  return (
    <dl className={styles.rows}>
      {rows.map((r) => (
        <div key={r.label} className={styles.row}>
          <dt>{r.label}</dt>
          <dd className="num" data-testid={r.testId}>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
