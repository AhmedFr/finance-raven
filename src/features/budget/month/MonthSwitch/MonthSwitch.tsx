import { ChevronLeft, ChevronRight } from "lucide-react";
import type { MonthSwitchProps } from "./MonthSwitch.types";
import styles from "./MonthSwitch.module.css";

export function MonthSwitch({ label, onPrevious, onNext }: MonthSwitchProps) {
  return (
    <div className={styles.switch}>
      <button type="button" className={styles.button} aria-label="Mois précédent" onClick={onPrevious}>
        <ChevronLeft size={20} aria-hidden="true" />
      </button>
      <span className={styles.label} data-testid="budget-month-label" aria-live="polite">{label}</span>
      <button type="button" className={styles.button} aria-label="Mois suivant" onClick={onNext}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
