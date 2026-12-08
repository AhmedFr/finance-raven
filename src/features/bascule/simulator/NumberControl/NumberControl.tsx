import { useId, useState } from "react";
import type { NumberControlProps } from "./NumberControl.types";
import { Field } from "../../../../components/Field";
import { toNullableNumber } from "../../../../lib/numbers";

export function NumberControl({ label, value, onCommit, min = 0, step = 1, hint }: NumberControlProps) {
  const id = useId();
  const [raw, setRaw] = useState(String(value));

  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    if (toNullableNumber(raw) !== value) setRaw(String(value));
  }

  const change = (text: string) => {
    setRaw(text);
    const parsed = toNullableNumber(text);
    if (parsed != null && parsed >= min && parsed !== value) onCommit(parsed);
  };

  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <input
        id={id} type="number" inputMode="decimal" min={min} step={step} value={raw}
        onChange={(e) => change(e.target.value)}
        onBlur={() => setRaw(String(value))}
      />
    </Field>
  );
}
