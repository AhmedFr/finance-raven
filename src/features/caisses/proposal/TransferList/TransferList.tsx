import { formatCents } from "../../format";
import type { TransferListProps } from "./TransferList.types";
import styles from "./TransferList.module.css";

export function TransferList({ transfers, accountLabel }: TransferListProps) {
  return (
    <section className={styles.section} aria-label="Virements à faire">
      <h3 className={styles.title}>Virements à faire</h3>
      {transfers.length === 0 ? (
        <p className={styles.empty}>Aucun virement : l'argent reste sur le compte.</p>
      ) : (
        <ul className={styles.list}>
          {transfers.map((t) => (
            <li key={`${t.fromAccountId}:${t.toAccountId}`} className={styles.row} data-testid="transfer-line">
              <span className={styles.route}>{accountLabel(t.fromAccountId)} vers {accountLabel(t.toAccountId)}</span>
              <span className="num">{formatCents(t.amount)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
