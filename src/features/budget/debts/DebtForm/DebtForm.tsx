import { useId } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import form from "../formStyles.module.css";
import type { DebtFormProps } from "./DebtForm.types";
import { useDebtForm } from "./useDebtForm";

export function DebtForm(props: DebtFormProps) {
  const f = useDebtForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  return (
    <form className={form.form} onSubmit={f.submit} noValidate>
      <Field label="Créancier" htmlFor={id("creditor")}>
        <input id={id("creditor")} value={draft.creditor} placeholder="Ex. Prêt étudiant" onChange={(e) => f.set("creditor", e.target.value)} />
      </Field>
      <Field label="Montant (€)" htmlFor={id("amount")}>
        <input id={id("amount")} inputMode="decimal" value={draft.amount} onChange={(e) => f.set("amount", e.target.value)} />
      </Field>
      <Field label="Date de début" htmlFor={id("start")}>
        <input id={id("start")} type="date" value={draft.startDate} onChange={(e) => f.set("startDate", e.target.value)} />
      </Field>
      <label className={form.check}>
        <input type="checkbox" checked={draft.scheduled} onChange={(e) => f.set("scheduled", e.target.checked)} />
        Échéancier mensuel
      </label>
      {draft.scheduled && (
        <>
          <Field label="Mensualité (€)" htmlFor={id("monthly")}>
            <input id={id("monthly")} inputMode="decimal" value={draft.monthlyAmount} onChange={(e) => f.set("monthlyAmount", e.target.value)} />
          </Field>
          <Field label="Première échéance" htmlFor={id("due")}>
            <input id={id("due")} type="date" value={draft.firstDueDate} onChange={(e) => f.set("firstDueDate", e.target.value)} />
          </Field>
        </>
      )}
      {f.error && <p role="alert" className={form.error}>{f.error}</p>}
      <div className={form.actions}>
        {props.onDelete && <Button variant="danger" onClick={f.requestDelete}>{f.armedDelete ? "Confirmer la suppression" : "Supprimer la dette"}</Button>}
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
}
