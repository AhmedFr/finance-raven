import type { PurchaseRowProps } from "./PurchaseRow.types";
import { Pill } from "../../../components/Pill";
import { categoryLabel } from "../../../domain/budget";
import { purchaseEur } from "../../../domain/expenses/purchases";
import { formatDay, formatEur, formatMoney } from "../../../domain/format/format";
import { useAppStore } from "../../../store/appStore";
import { EXPENSES_FR } from "../../../i18n/expenses";
import styles from "./PurchaseRow.module.css";

export function PurchaseRow({ purchase, fx, linked = false, onOpen }: PurchaseRowProps) {
  const categories = useAppStore((s) => s.budget.categories);
  const foreign = purchase.currency !== "EUR";
  return (
    <button type="button" className={styles.row} data-testid="purchase-row" aria-label={`Modifier l'achat ${purchase.label}`} onClick={onOpen}>
      <span className={styles.names}>
        <strong className={styles.label}>{purchase.label}</strong>
        <span className={styles.sub}>{formatDay(purchase.date)} · {categoryLabel(categories, purchase.categoryId)}</span>
      </span>
      <span className={styles.amount}>
        <span className="num">{formatMoney(purchase.amount, purchase.currency)}</span>
        {foreign && <span className={styles.sub}>{formatEur(purchaseEur(purchase, fx))}</span>}
      </span>
      <span className={styles.scope}>
        <Pill tone={purchase.scope === "pro" ? "good" : "neutral"}>{EXPENSES_FR.scopes[purchase.scope]}</Pill>
        {linked && <span data-testid="purchase-linked"><Pill tone="good">{EXPENSES_FR.linked}</Pill></span>}
      </span>
    </button>
  );
}
