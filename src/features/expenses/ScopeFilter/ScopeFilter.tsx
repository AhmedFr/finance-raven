import { useRef, type KeyboardEvent } from "react";
import type { ScopeFilterProps } from "./ScopeFilter.types";
import { EXPENSES_FR, SCOPE_FILTERS } from "../../../i18n/expenses";
import { cx } from "../../../lib/cx";
import styles from "./ScopeFilter.module.css";

export function ScopeFilter({ value, onChange }: ScopeFilterProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    e.preventDefault();
    const next = (index + step + SCOPE_FILTERS.length) % SCOPE_FILTERS.length;
    onChange(SCOPE_FILTERS[next]);
    refs.current[next]?.focus();
  };
  return (
    <div className={styles.group} role="radiogroup" aria-label="Filtrer par usage">
      {SCOPE_FILTERS.map((f, i) => (
        <button
          key={f}
          ref={(el) => { refs.current[i] = el; }}
          tabIndex={value === f ? 0 : -1}
          onKeyDown={(e) => onKeyDown(e, i)}
          type="button"
          role="radio"
          aria-checked={value === f}
          className={cx(styles.option, value === f && styles.active)}
          onClick={() => onChange(f)}
        >
          {EXPENSES_FR.filters[f]}
        </button>
      ))}
    </div>
  );
}
