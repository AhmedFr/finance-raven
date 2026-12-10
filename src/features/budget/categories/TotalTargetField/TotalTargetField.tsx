import { useId, useState, type KeyboardEvent } from "react";
import { Field } from "../../../../components/Field";
import { toNullableNumber } from "../../../../lib/numbers";
import type { TotalTargetFieldProps } from "./TotalTargetField.types";
import styles from "./TotalTargetField.module.css";

const asText = (v: number | null) => (v == null ? "" : String(v));

export function TotalTargetField({ value, onCommit }: TotalTargetFieldProps) {
  const id = useId();
  const [text, setText] = useState(asText(value));
  const [seen, setSeen] = useState(value);
  if (seen !== value) { setSeen(value); setText(asText(value)); }

  const commit = () => {
    const parsed = toNullableNumber(text);
    if (text.trim() !== "" && (parsed == null || parsed < 0)) { setText(asText(value)); return; }
    if (parsed !== value) onCommit(parsed);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") { e.preventDefault(); commit(); }
  };
  return (
    <Field label="Objectif total du mois (€)" htmlFor={id} hint="Vide : somme des objectifs des catégories perso." className={styles.field}>
      <input id={id} inputMode="decimal" value={text} onChange={(e) => setText(e.target.value)} onBlur={commit} onKeyDown={onKeyDown} />
    </Field>
  );
}
