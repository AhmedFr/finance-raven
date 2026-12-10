import { Pill } from "../../../../components/Pill";
import { formatDay } from "../../../../domain/format/format";
import { taxPaymentLabel } from "../../../../domain/reconciliation";
import { categoryLabel } from "../../../../domain/budget";
import { cx } from "../../../../lib/cx";
import { useAppStore } from "../../../../store/appStore";
import { formatAmount } from "../../format";
import type { TransactionRowProps } from "./TransactionRow.types";
import styles from "./TransactionRow.module.css";

export function TransactionRow({ transaction: t, accountLabel, onOpen }: TransactionRowProps) {
  const categories = useAppStore((s) => s.budget.categories);
  const title = t.counterparty || t.rawLabel;
  return (
    <button type="button" className={styles.row} data-testid="transaction-row" aria-label={`Ouvrir la transaction ${title}`} onClick={onOpen}>
      <span className={styles.names}>
        <strong className={styles.label}>{title}</strong>
        <span className={styles.sub}>{formatDay(t.date)} · {accountLabel}</span>
      </span>
      <span className={cx(styles.amount, "num", t.amount > 0 && styles.inflow)}>{formatAmount(t.amount, t.currency)}</span>
      <span className={styles.badges}>
        {t.categoryId && <span data-testid="category-badge"><Pill>{categoryLabel(categories, t.categoryId)}</Pill></span>}
        {t.transferPairId && <span data-testid="transfer-badge"><Pill>Virement interne</Pill></span>}
        {t.entryId && <span data-testid="reconciled-badge"><Pill tone="good">Encaissement rapproché</Pill></span>}
        {t.taxPaymentRef && <span data-testid="tax-badge"><Pill tone="good">{taxPaymentLabel(t.taxPaymentRef)}</Pill></span>}
      </span>
    </button>
  );
}
