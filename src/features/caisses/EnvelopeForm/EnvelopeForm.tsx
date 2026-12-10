import { useId } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import type { EnvelopeKind } from "../../../domain/caisses";
import { KIND_LABELS, KINDS } from "./EnvelopeForm.constants";
import type { EnvelopeFormProps } from "./EnvelopeForm.types";
import { useEnvelopeForm } from "./useEnvelopeForm";
import styles from "./EnvelopeForm.module.css";

export function EnvelopeForm({ initial, accounts, reserveTaken, onSubmit, onCancel }: EnvelopeFormProps) {
  const f = useEnvelopeForm({ initial, onSubmit });
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <Field label="Nom" htmlFor={id("label")} className={styles.wide}>
        <input id={id("label")} value={f.draft.label} placeholder="Ex. Vacances" onChange={(e) => f.set("label", e.target.value)} />
      </Field>
      <Field label="Type" htmlFor={id("kind")} className={styles.wide}>
        <select id={id("kind")} value={f.draft.kind} onChange={(e) => f.set("kind", e.target.value as EnvelopeKind)}>
          {KINDS.map((k) => (
            <option key={k} value={k} disabled={k === "reserve_fiscale" && reserveTaken}>{KIND_LABELS[k]}</option>
          ))}
        </select>
      </Field>
      <Field label="Objectif" htmlFor={id("goal")} hint="Laisse vide si tu n'en as pas">
        <input id={id("goal")} inputMode="decimal" value={f.draft.goal} onChange={(e) => f.set("goal", e.target.value)} />
      </Field>
      <Field label="Date visée" htmlFor={id("date")} hint="Facultatif">
        <input id={id("date")} type="date" value={f.draft.targetDate} onChange={(e) => f.set("targetDate", e.target.value)} />
      </Field>
      <Field label="Compte" htmlFor={id("account")} className={styles.wide}>
        <select id={id("account")} value={f.draft.accountId} onChange={(e) => f.set("accountId", e.target.value)}>
          <option value="">Aucun compte</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </Field>
      {f.error && <p role="alert" className={styles.error}>{f.error}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
}
