import type { PurchaseGroupProps } from "./PurchaseGroup.types";
import { formatEur } from "../../../domain/format/format";
import { PurchaseRow } from "../PurchaseRow";
import styles from "./PurchaseGroup.module.css";

export function PurchaseGroup({ group, fx, linkedIds, onOpen }: PurchaseGroupProps) {
  return (
    <section className={styles.group} aria-label={group.label}>
      <header className={styles.head}>
        <h3 className={styles.month}>{group.label}</h3>
        <span className="num">{formatEur(group.total)}</span>
      </header>
      <ul className={styles.items}>
        {group.purchases.map((p) => (
          <li key={p.id}><PurchaseRow purchase={p} fx={fx} linked={linkedIds?.has(p.id) ?? false} onOpen={() => onOpen(p.id)} /></li>
        ))}
      </ul>
    </section>
  );
}
