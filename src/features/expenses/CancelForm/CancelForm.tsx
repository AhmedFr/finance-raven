import { useId } from "react";
import type { CancelFormProps } from "./CancelForm.types";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { formatDay } from "../../../domain/format/format";
import { useCancelForm } from "./useCancelForm";
import styles from "./CancelForm.module.css";

export function CancelForm({ subscription, today, onSubmit, onResume, onCancel }: CancelFormProps) {
  const f = useCancelForm({ subscription, today, onSubmit });
  const id = useId();
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <p className={styles.note}>
        {subscription.endDate
          ? `${subscription.label} se termine le ${formatDay(subscription.endDate)}. Tu peux changer cette date ou reprendre l'abonnement.`
          : `${subscription.label} reste compté jusqu'au dernier jour choisi, puis s'arrête.`}
      </p>
      <Field label="Dernier jour" htmlFor={id} className={styles.wide}>
        <input id={id} type="date" value={f.date} onChange={(e) => f.setDate(e.target.value)} />
      </Field>
      {f.error && <p role="alert" className={styles.error}>{f.error}</p>}
      <div className={styles.actions}>
        {subscription.endDate && <Button onClick={onResume}>Reprendre l'abonnement</Button>}
        <Button variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Confirmer la résiliation</Button>
      </div>
    </form>
  );
}
