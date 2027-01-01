import { formatEur } from "../../../domain/format/format";
import { cx } from "../../../lib/cx";
import { LIVING_LABELS, formatAdded, monthNumber, monthTitle, upcomingReceipts } from "../format";
import { MonthStateTag } from "../MonthStateTag";
import type { MonthRowProps } from "./MonthRow.types";
import styles from "./MonthTable.module.css";

export function MonthRow({ month, envelopes, showUnallocated }: MonthRowProps) {
  const upcoming = upcomingReceipts(month);
  return (
    <tr data-testid={`plan-month-${monthNumber(month)}`} data-state={month.state}>
      <th scope="row">
        <span className={styles.month}>{monthTitle(month)}</span>
        <MonthStateTag state={month.state} />
      </th>
      <td>
        {formatEur(month.receipts.total)}
        {upcoming > 0 && month.receipts.received > 0 && <span className={styles.sub}>dont {formatEur(upcoming)} à venir</span>}
      </td>
      <td>{formatEur(month.reserve)}</td>
      <td>
        {formatEur(month.living.amount)}
        <span className={styles.sub}>{LIVING_LABELS[month.living.basis]}</span>
      </td>
      <td className={cx(styles.remaining, month.remaining < 0 && styles.negative)}>{formatEur(month.remaining)}</td>
      {envelopes.map((envelope, i) => {
        const cell = month.caisses[envelope.id] ?? { added: 0, balance: 0 };
        return (
          <td key={envelope.id} className={cx(i === 0 && styles.split)}>
            {formatAdded(cell.added)}
            <span className={styles.sub}>solde {formatEur(cell.balance)}</span>
          </td>
        );
      })}
      {showUnallocated && <td>{formatEur(month.unallocated)}</td>}
    </tr>
  );
}
