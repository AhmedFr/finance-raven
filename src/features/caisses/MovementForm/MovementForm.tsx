import { useId, useState, type FormEvent } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { draftToMovement } from "./movementDraft";
import type { MovementDraft, MovementFormProps, MovementType } from "./MovementForm.types";
import styles from "./MovementForm.module.css";

export function MovementForm({ today, onAdd }: MovementFormProps) {
  const uid = useId();
  const initial = (): MovementDraft => ({ amount: "", date: today, type: "manual" });
  const [draft, setDraft] = useState<MovementDraft>(initial);
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const result = draftToMovement(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(null);
    onAdd(result.input);
    setDraft(initial());
  };
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field label="Montant" htmlFor={`${uid}-amount`}>
        <input id={`${uid}-amount`} inputMode="decimal" value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} />
      </Field>
      <Field label="Date" htmlFor={`${uid}-date`}>
        <input id={`${uid}-date`} type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
      </Field>
      <Field label="Type" htmlFor={`${uid}-type`} className={styles.wide}>
        <select id={`${uid}-type`} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as MovementType })}>
          <option value="manual">Mouvement</option>
          <option value="opening">Montant de départ</option>
        </select>
      </Field>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.wide}>
        <Button type="submit" variant="primary">Ajouter</Button>
      </div>
    </form>
  );
}
