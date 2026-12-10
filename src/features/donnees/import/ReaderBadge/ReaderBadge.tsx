import { Pill } from "../../../../components/Pill";
import { readerInfo } from "../../../../domain/statements/readers";
import type { ReaderBadgeProps } from "./ReaderBadge.types";
import styles from "./ReaderBadge.module.css";

export function ReaderBadge({ readerId }: ReaderBadgeProps) {
  const info = readerInfo(readerId);
  return (
    <div className={styles.badge}>
      <p className={styles.line} data-testid="reader-detected">Format reconnu : {info.label}</p>
      {!info.verified && <span data-testid="reader-unverified"><Pill tone="warn">Format à confirmer</Pill></span>}
    </div>
  );
}
