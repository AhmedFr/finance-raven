import { useId } from "react";
import type { ShareControlProps } from "./ShareControl.types";
import { Field } from "../../../../components/Field";
import { formatPct } from "../../../../domain/format/format";
import styles from "./ShareControl.module.css";

export function ShareControl({ label, value, onChange }: ShareControlProps) {
  const id = useId();
  const percent = Math.round(value * 100);
  return (
    <Field label={label} htmlFor={id}>
      <div className={styles.row}>
        <input
          id={id} className={styles.range} type="range" min={0} max={100} step={1} value={percent}
          aria-valuetext={formatPct(value)}
          onChange={(e) => onChange(Number(e.target.value) / 100)}
        />
        <output htmlFor={id} className={`num ${styles.value}`}>{formatPct(value)}</output>
      </div>
    </Field>
  );
}
