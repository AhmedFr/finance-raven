import { useId, useState, type FormEvent } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { draftToValue } from "../assetDraft";
import type { ValueFormProps } from "./ValueForm.types";
import styles from "./ValueForm.module.css";

export function ValueForm({ today, onAdd }: ValueFormProps) {
  const uid = useId();
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToValue({ amount, date });
    if (!result.ok) return setError(result.error);
    if (!onAdd(result.input)) return setError("Cette valeur n'a pas pu être enregistrée.");
    setError(null);
    setAmount("");
  };
  return (
    <form className={styles.form} aria-label="Ajouter une valeur" onSubmit={submit} noValidate>
      <Field label="Date" htmlFor={`${uid}-date`}>
        <input id={`${uid}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Montant (€)" htmlFor={`${uid}-amount`}>
        <input id={`${uid}-amount`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </Field>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.wide}><Button type="submit" variant="secondary">Ajouter</Button></div>
    </form>
  );
}
