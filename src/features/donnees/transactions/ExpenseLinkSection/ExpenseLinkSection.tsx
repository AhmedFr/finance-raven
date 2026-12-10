import { Button } from "../../../../components/Button";
import type { ExpenseLinkSectionProps } from "./ExpenseLinkSection.types";
import { EXPENSE_LINK_FR as T } from "./ExpenseLinkSection.constants";
import styles from "./ExpenseLinkSection.module.css";

export function ExpenseLinkSection({ linkedLabel, linkedMissing = false, suggestions, busy = false, onUnlink, onLink, onCreatePurchase }: ExpenseLinkSectionProps) {
  if (linkedLabel !== null || linkedMissing) {
    return (
      <section className={styles.section} aria-label={T.label}>
        <h3 className={styles.title}>{T.label}</h3>
        <p className={styles.hint}>{linkedLabel === null ? T.linkedMissing : T.linked(linkedLabel)}</p>
        <Button disabled={busy} onClick={onUnlink}>{T.unlink}</Button>
      </section>
    );
  }
  return (
    <section className={styles.section} aria-label={T.label}>
      <h3 className={styles.title}>{T.label}</h3>
      {suggestions.length === 0 && <p className={styles.hint}>{T.none}</p>}
      <ul className={styles.list}>
        {suggestions.map((s) => (
          <li key={s.id} className={styles.item}>
            <span className={styles.label}>{s.targetLabel}</span>
            <Button size="sm" disabled={busy} aria-label={T.linkTo(s.targetLabel)} onClick={() => onLink(s.id)}>{T.link}</Button>
          </li>
        ))}
      </ul>
      <Button disabled={busy} onClick={onCreatePurchase}>{T.create}</Button>
    </section>
  );
}
