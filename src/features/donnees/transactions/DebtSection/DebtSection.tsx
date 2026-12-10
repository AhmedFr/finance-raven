import { Button } from "../../../../components/Button";
import type { DebtSectionProps } from "./DebtSection.types";
import { DEBT_SECTION_FR as T } from "./DebtSection.constants";
import styles from "./DebtSection.module.css";

export function DebtSection({ creditor, busy = false, onConfirm }: DebtSectionProps) {
  return (
    <section className={styles.section} aria-label={T.label}>
      <h3 className={styles.title}>{T.label}</h3>
      <p className={styles.hint}>{T.question(creditor)}</p>
      <Button disabled={busy} onClick={onConfirm}>{T.confirm}</Button>
    </section>
  );
}
