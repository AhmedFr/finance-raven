import { ChevronDown } from "lucide-react";
import { formatEur } from "../../../domain/format/format";
import { cx } from "../../../lib/cx";
import { LIVING_LABELS, formatAdded, monthNumber, monthTitle, upcomingReceipts } from "../format";
import { MonthStateTag } from "../MonthStateTag";
import type { MonthBlockProps } from "./MonthBlock.types";
import styles from "./MonthList.module.css";

export function MonthBlock({ month, envelopes, showUnallocated }: MonthBlockProps) {
  const upcoming = upcomingReceipts(month);
  return (
    <details className={styles.month} open={month.state === "current"} data-testid={`plan-month-${monthNumber(month)}`}>
      <summary className={styles.summary}>
        <ChevronDown size={16} aria-hidden="true" className={styles.chevron} />
        <span className={styles.name}>{monthTitle(month)}</span>
        <MonthStateTag state={month.state} />
        <span className={styles.left}>
          <span className={styles.hint}>reste</span>{" "}
          <span className={cx(styles.amount, month.remaining < 0 && styles.negative)}>{formatEur(month.remaining)}</span>
        </span>
      </summary>
      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>Encaissements{upcoming > 0 && month.receipts.received > 0 && <span className={styles.hint}> dont {formatEur(upcoming)} à venir</span>}</dt>
          <dd>{formatEur(month.receipts.total)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Réserve fiscale à prévoir</dt>
          <dd>{formatEur(month.reserve)}</dd>
        </div>
        <div className={styles.row}>
          <dt>Vie courante <span className={styles.hint}>{LIVING_LABELS[month.living.basis]}</span></dt>
          <dd>{formatEur(month.living.amount)}</dd>
        </div>
      </dl>
      {envelopes.length > 0 && (
        <>
          <h3 className={styles.subtitle}>Dans tes caisses</h3>
          <dl className={styles.rows}>
            {envelopes.map((envelope) => {
              const cell = month.caisses[envelope.id] ?? { added: 0, balance: 0 };
              return (
                <div className={styles.row} key={envelope.id}>
                  <dt>{envelope.label}</dt>
                  <dd>
                    {formatAdded(cell.added)}
                    <span className={styles.balance}>solde {formatEur(cell.balance)}</span>
                  </dd>
                </div>
              );
            })}
            {showUnallocated && Math.round(month.unallocated) !== 0 && (
              <div className={styles.row}>
                <dt>Non réparti</dt>
                <dd>{formatEur(month.unallocated)}</dd>
              </div>
            )}
          </dl>
        </>
      )}
    </details>
  );
}
