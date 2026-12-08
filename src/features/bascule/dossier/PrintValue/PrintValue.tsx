import type { PrintValueProps } from "./PrintValue.types";
import styles from "./PrintValue.module.css";

export function PrintValue({ text }: PrintValueProps) {
  return <p className={styles.value} data-print-only>{text}</p>;
}
