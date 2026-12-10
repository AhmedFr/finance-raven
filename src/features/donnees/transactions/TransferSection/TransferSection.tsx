import { Button } from "../../../../components/Button";
import { formatDay } from "../../../../domain/format/format";
import { formatAmount } from "../../format";
import type { TransferSectionProps } from "./TransferSection.types";
import styles from "./TransferSection.module.css";

export function TransferSection({ paired, candidates, busy = false, onUnpair, onPair }: TransferSectionProps) {
  if (paired) {
    return (
      <section className={styles.section} aria-label="Virement interne">
        <p className={styles.hint}>Cette transaction est associée à un virement interne : elle ne compte ni en recette ni en dépense.</p>
        <Button disabled={busy} onClick={onUnpair}>Dissocier le virement</Button>
      </section>
    );
  }
  return (
    <section className={styles.section} aria-label="Associer à un virement">
      <h3 className={styles.title}>Associer à un virement</h3>
      {candidates.length === 0 && <p className={styles.hint}>Aucune transaction ne correspond à un virement.</p>}
      <ul className={styles.list}>
        {candidates.map(({ transaction: t, accountLabel }) => (
          <li key={t.id} className={styles.item}>
            <span className={styles.text}>
              <span className={styles.label}>{t.counterparty || t.rawLabel}</span>
              <span className={styles.sub}>{formatDay(t.date)} · {accountLabel} · <span className="num">{formatAmount(t.amount, t.currency)}</span></span>
            </span>
            <Button size="sm" disabled={busy} onClick={() => onPair(t.id)}>Associer</Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
