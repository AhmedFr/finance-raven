import type { ProgressBarProps } from "./ProgressBar.types";
import styles from "./ProgressBar.module.css";

export function ProgressBar({ ratio, label }: ProgressBarProps) {
  const safe = Number.isFinite(ratio) ? ratio : 0;
  const pct = Math.round(Math.max(0, Math.min(1, safe)) * 100);
  return (
    <div className={styles.track} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <span className={styles.fill} style={{ width: `${pct}%` }} />
    </div>
  );
}
