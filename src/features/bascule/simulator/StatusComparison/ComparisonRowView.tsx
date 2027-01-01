import { Pill } from "../../../../components/Pill";
import { formatEur } from "../../../../domain/format/format";
import type { ComparisonRow } from "../../../../domain/statuses/comparison";
import { cx } from "../../../../lib/cx";
import { SIM_FR as T } from "../simulator.constants";
import { formatDifference } from "../simulatorFormat";
import styles from "./StatusComparison.module.css";

const figuresOf = (row: ComparisonRow): Array<[string, string]> | null => {
  if (row.netPerYear === null || row.netPerMonth === null || !row.result) return null;
  const difference = row.reference ? T.yourBase : row.difference === null ? "" : formatDifference(row.difference);
  return [
    [T.perYear, formatEur(row.netPerYear)],
    [T.perMonth, formatEur(row.netPerMonth)],
    [T.difference, difference],
    [T.compareQuarters, String(row.result.retirementQuarters)],
  ];
};

export function ComparisonRowView({ row, year }: { row: ComparisonRow; year: number }) {
  const figures = figuresOf(row);
  return (
    <tr className={cx(styles.row, row.best && styles.best, row.impossible && styles.impossible)} data-testid={`compare-${row.id}`}>
      <th scope="row" className={styles.choice}>
        <span className={styles.head}>
          <span className={styles.name}>{T.compareNames[row.id]}</span>
          {row.best && <Pill tone="good">{T.best}</Pill>}
          {row.conditional && <Pill tone="warn">{T.conditional}</Pill>}
          {row.tooLate && <Pill tone="warn">{`${T.tooLate} ${year}`}</Pill>}
          {row.impossible && <Pill tone="crit">{T.impossible}</Pill>}
        </span>
      </th>
      {figures === null ? (
        <td className={styles.pending} colSpan={4} role="status">{T.computing}</td>
      ) : (
        figures.map(([label, value], index) => (
          <td key={label} className={cx(styles.cell, index === 0 && styles.net)}>
            <span className={styles.label}>{label}</span>
            <span className={cx("num", styles.figure)}>{value}</span>
          </td>
        ))
      )}
    </tr>
  );
}
