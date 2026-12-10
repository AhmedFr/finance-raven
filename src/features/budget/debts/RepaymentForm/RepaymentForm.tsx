import { useId, useState, type FormEvent } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import { toNullableNumber } from "../../../../lib/numbers";
import type { RepaymentFormProps } from "./RepaymentForm.types";
import styles from "./RepaymentForm.module.css";

export function RepaymentForm({ defaultDate, onSubmit }: RepaymentFormProps) {
  const uid = useId();
  const [date, setDate] = useState(defaultDate);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = toNullableNumber(amount);
    if (!date) { setError("Indique la date."); return; }
    if (value == null || value <= 0) { setError("Indique un montant supérieur à zéro."); return; }
    setError(null);
    onSubmit({ date, amount: value, transactionId: null });
    setAmount("");
  };
  return (
    <form className={styles.form} aria-label="Ajouter un remboursement" onSubmit={submit} noValidate>
      <Field label="Date" htmlFor={`${uid}-date`}>
        <input id={`${uid}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Montant (€)" htmlFor={`${uid}-amount`}>
        <input id={`${uid}-amount`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </Field>
      <Button type="submit">Ajouter</Button>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </form>
  );
}
