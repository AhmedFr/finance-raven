import { useId } from "react";
import { Field } from "../../../components/Field";
import type { YearSelectProps } from "./YearSelect.types";
import styles from "./YearSelect.module.css";

export function YearSelect({ years, value, onChange }: YearSelectProps) {
  const id = useId();
  return (
    <Field label="Année" htmlFor={id} className={styles.field}>
      <select id={id} value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {years.map((year) => (
          <option key={year} value={year}>{year}</option>
        ))}
      </select>
    </Field>
  );
}
