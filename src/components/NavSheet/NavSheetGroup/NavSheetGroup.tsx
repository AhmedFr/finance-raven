import { cx } from "../../../lib/cx";
import type { NavSheetGroupProps } from "./NavSheetGroup.types";
import styles from "./NavSheetGroup.module.css";

export function NavSheetGroup({ id, label, active, children }: NavSheetGroupProps) {
  const labelId = `navsheet-section-${id}`;
  return (
    <div className={styles.group} data-tour={`sheet-group-${id}`}>
      <p id={labelId} className={cx(styles.eyebrow, active && styles.eyebrowActive)}>{label}</p>
      <ul className={styles.list} aria-labelledby={labelId}>{children}</ul>
    </div>
  );
}
