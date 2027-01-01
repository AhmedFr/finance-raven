import { formatEur } from "../../../domain/format/format";
import { cx } from "../../../lib/cx";
import { formatAdded } from "../format";
import type { TotalRowProps } from "./TotalRow.types";
import styles from "./MonthTable.module.css";

export function TotalRow({ year, months, totals, envelopes, showUnallocated }: TotalRowProps) {
  const last = months[months.length - 1];
  return (
    <tr>
      <th scope="row">Total {year}</th>
      <td>{formatEur(totals.receipts.total)}</td>
      <td>{formatEur(totals.reserve)}</td>
      <td>{formatEur(totals.living)}</td>
      <td className={cx(styles.remaining, totals.remaining < 0 && styles.negative)}>{formatEur(totals.remaining)}</td>
      {envelopes.map((envelope, i) => (
        <td key={envelope.id} className={cx(i === 0 && styles.split)}>
          {formatAdded(months.reduce((sum, month) => sum + (month.caisses[envelope.id]?.added ?? 0), 0))}
          <span className={styles.sub}>solde {formatEur(last?.caisses[envelope.id]?.balance ?? 0)}</span>
        </td>
      ))}
      {showUnallocated && <td>{formatEur(months.reduce((sum, month) => sum + month.unallocated, 0))}</td>}
    </tr>
  );
}
