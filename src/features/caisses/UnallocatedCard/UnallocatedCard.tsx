import { Wallet } from "lucide-react";
import { Card } from "../../../components/Card";
import { cx } from "../../../lib/cx";
import { formatCents } from "../format";
import type { UnallocatedCardProps } from "./UnallocatedCard.types";
import styles from "./UnallocatedCard.module.css";

export function UnallocatedCard({ money }: UnallocatedCardProps) {
  const negative = money.unallocated < 0;
  return (
    <div data-testid="unallocated">
      <Card icon={Wallet} title="Non affecté" tone="white">
        <p className={cx(styles.amount, negative && styles.negative)} data-testid="unallocated-amount">{formatCents(money.unallocated)}</p>
        {negative && <p className={styles.hint}>Tu as affecté plus que ce que tes comptes contiennent.</p>}
        <dl className={styles.rows}>
          <div className={styles.row}><dt>Sur tes comptes</dt><dd data-testid="accounts-total">{formatCents(money.accountsTotal)}</dd></div>
          <div className={styles.row}><dt>Dans tes caisses</dt><dd data-testid="allocated-total">{formatCents(money.allocated)}</dd></div>
        </dl>
        {money.missingAccounts > 0 && (
          <p className={styles.hint}>{money.missingAccounts} {money.missingAccounts > 1 ? "comptes sans solde" : "compte sans solde"}</p>
        )}
      </Card>
    </div>
  );
}
