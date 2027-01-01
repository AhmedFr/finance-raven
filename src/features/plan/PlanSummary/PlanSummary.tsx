import { formatEur } from "../../../domain/format/format";
import { cx } from "../../../lib/cx";
import type { PlanSummaryProps } from "./PlanSummary.types";
import styles from "./PlanSummary.module.css";

export function PlanSummary({ year, totals, suggestion }: PlanSummaryProps) {
  const { receipts } = totals;
  const parts = [
    { label: "reçus", amount: receipts.received },
    { label: "prévus", amount: receipts.planned },
    { label: "projetés", amount: receipts.projected },
  ].filter((part) => Math.round(part.amount) !== 0);
  return (
    <section className={styles.summary} aria-label={`Résumé ${year}`} data-testid="plan-summary">
      <div className={styles.hero}>
        <h2 className={styles.label}>Ce qui reste en {year}</h2>
        <p className={cx(styles.total, totals.remaining < 0 && styles.negative)} data-testid="plan-remaining">
          {formatEur(totals.remaining)}
        </p>
        <p className={styles.caveat}>Tes dépenses pro ne sont pas déduites de ce reste.</p>
      </div>
      <dl className={styles.rows}>
        <div className={styles.row}>
          <dt>Encaissements attendus</dt>
          <dd data-testid="plan-receipts">{formatEur(receipts.total)}</dd>
          {parts.length > 0 && (
            <dd className={styles.detail}>{parts.map((p) => `${formatEur(p.amount)} ${p.label}`).join(" · ")}</dd>
          )}
        </div>
        <div className={styles.row}>
          <dt>Réserve fiscale à mettre de côté</dt>
          <dd data-testid="plan-reserve">{formatEur(totals.reserve)}</dd>
          {suggestion && <dd className={styles.detail}>environ {suggestion.percent} % de ce que tu encaisses</dd>}
        </div>
        <div className={styles.row}>
          <dt>Vie courante</dt>
          <dd data-testid="plan-living">{formatEur(totals.living)}</dd>
        </div>
      </dl>
    </section>
  );
}
