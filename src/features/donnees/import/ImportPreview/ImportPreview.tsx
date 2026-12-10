import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../format";
import { PREVIEW_ROWS } from "./ImportPreview.constants";
import type { ImportPreviewProps } from "./ImportPreview.types";
import styles from "./ImportPreview.module.css";

export function ImportPreview({ plan, currency }: ImportPreviewProps) {
  const { statement, candidates, balances } = plan;
  const end = balances[balances.length - 1] ?? null;
  const shown = candidates.slice(0, PREVIEW_ROWS);
  return (
    <div className={styles.preview} data-testid="import-preview">
      <ul className={styles.counts}>
        <li data-testid="preview-new">{candidates.length - plan.duplicateCount} nouvelles transactions</li>
        <li data-testid="preview-duplicates">{plan.duplicateCount} déjà importées</li>
        <li data-testid="preview-transfers">{plan.transferCount} virements internes</li>
      </ul>
      <p className={styles.meta}>Période : {formatDay(statement.periodStart)} au {formatDay(statement.periodEnd)}</p>
      {end && <p className={styles.meta}>Solde final : <span className="num">{formatAmount(end.amount, currency)}</span> au {formatDay(end.date)}</p>}
      <ul className={styles.rows}>
        {shown.map((c, i) => (
          <li key={`${c.fingerprint}-${i}`} className={c.duplicate ? styles.duplicate : styles.row}>
            <span className={styles.date}>{formatDay(c.row.date)}</span>
            <span className={styles.label}>{c.row.rawLabel}</span>
            <span className={`${styles.amount} num`}>{formatAmount(c.row.amount, currency)}</span>
          </li>
        ))}
      </ul>
      {candidates.length > shown.length && <p className={styles.meta}>et {candidates.length - shown.length} autres lignes</p>}
    </div>
  );
}
