import { STATE_LABELS } from "../format";
import type { MonthStateTagProps } from "./MonthStateTag.types";
import styles from "./MonthStateTag.module.css";

export function MonthStateTag({ state }: MonthStateTagProps) {
  return <span className={styles.tag} data-state={state}>{STATE_LABELS[state]}</span>;
}
