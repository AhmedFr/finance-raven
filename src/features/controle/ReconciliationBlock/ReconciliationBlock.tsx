import { Link } from "react-router";
import { reconciliationSummary } from "../../../domain/control";
import { formatDay, formatMoney, formatPct } from "../../../domain/format/format";
import { UNRECONCILED_VISIBLE } from "./ReconciliationBlock.constants";
import type { ReconciliationBlockProps } from "./ReconciliationBlock.types";
import styles from "./ReconciliationBlock.module.css";

export function ReconciliationBlock({ entries, transactions, ready }: ReconciliationBlockProps) {
  if (!ready) {
    return (
      <div className={styles.block}>
        <h2 className={styles.title}>Rapprochement</h2>
        <p className={styles.line}>Chargement de tes relevés.</p>
      </div>
    );
  }
  const summary = reconciliationSummary(entries, transactions);
  const shown = summary.unreconciled.slice(0, UNRECONCILED_VISIBLE);
  const rest = summary.unreconciled.length - shown.length;
  return (
    <div className={styles.block}>
      <h2 className={styles.title}>Rapprochement</h2>
      <p className={styles.line} data-testid="reconciliation-share">
        {formatPct(summary.share)} de tes encaissements reçus sont rapprochés ({summary.reconciled} sur {summary.received}).
      </p>
      {shown.length > 0 && (
        <ul className={styles.list} data-testid="unreconciled-list" aria-label="Encaissements non rapprochés">
          {shown.map((e) => (
            <li key={e.id} className={styles.row}>
              <span className={styles.label}>{e.label || "Encaissement"}</span>
              <span className={styles.meta}>{formatDay(e.date)} · {formatMoney(e.amount, e.currency)}</span>
            </li>
          ))}
        </ul>
      )}
      {rest > 0 && <p className={styles.line}>et {rest} {rest > 1 ? "autres" : "autre"}.</p>}
      {summary.unreconciled.length > 0 && <Link to="/donnees/transactions" className={styles.link}>Rapprocher dans les transactions</Link>}
    </div>
  );
}
