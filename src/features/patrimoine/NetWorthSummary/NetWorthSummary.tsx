import { Card } from "../../../components/Card";
import { NO_ACCOUNT_NOTE } from "../messages";
import { formatAmount } from "../money";
import { breakdownRows, missingNote, signedEur } from "./NetWorthSummary.utils";
import type { NetWorthSummaryProps } from "./NetWorthSummary.types";
import styles from "./NetWorthSummary.module.css";

export function NetWorthSummary({ netWorth }: NetWorthSummaryProps) {
  return (
    <Card tone="lime">
      <p className={styles.label}>Patrimoine net au {netWorth.asOf.split("-").reverse().join("/")}</p>
      <p className={styles.total} data-testid="patrimoine-total">{formatAmount(netWorth.total)}</p>
      <dl className={styles.rows} data-testid="patrimoine-breakdown">
        {breakdownRows(netWorth).map((r) => (
          <div key={r.key} className={styles.row} data-testid={`patrimoine-${r.key}`}>
            <dt>{r.label}</dt>
            <dd className="num">{signedEur(formatAmount(r.value), r.value)}</dd>
          </div>
        ))}
      </dl>
      {netWorth.accounts.length === 0 && <p className={styles.note}>{NO_ACCOUNT_NOTE}</p>}
      {netWorth.missingAccounts > 0 && <p className={styles.note}>{missingNote(netWorth.missingAccounts)}</p>}
    </Card>
  );
}
