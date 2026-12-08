import { useId } from "react";
import type { Currency, PaymentLag } from "../../../../domain/model.types";
import type { ProjectionFormProps } from "./ProjectionForm.types";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import { BASCULE_FR, PAYMENT_LAGS } from "../../../../i18n/bascule";
import { CURRENCIES, FR } from "../../../../i18n/fr";
import { useProjectionForm } from "../useProjectionForm";
import styles from "./ProjectionForm.module.css";

export function ProjectionForm(props: ProjectionFormProps) {
  const f = useProjectionForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <Field label="Source" htmlFor={id("source")} className={styles.wide}>
        <select id={id("source")} value={draft.sourceId} onChange={(e) => f.pickSource(e.target.value)}>
          {props.sources.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </Field>
      <Field label="Du" htmlFor={id("from")}>
        <input id={id("from")} type="date" value={draft.from} onChange={(e) => f.set("from", e.target.value)} />
      </Field>
      <Field label="Au" htmlFor={id("to")} hint="Laisse vide si la période n'a pas de fin.">
        <input id={id("to")} type="date" value={draft.to} onChange={(e) => f.set("to", e.target.value)} />
      </Field>
      <Field label="Montant mensuel" htmlFor={id("amount")}>
        <input id={id("amount")} inputMode="decimal" value={draft.amount} onChange={(e) => f.set("amount", e.target.value)} />
      </Field>
      <Field label="Devise" htmlFor={id("currency")}>
        <select id={id("currency")} value={draft.currency} onChange={(e) => f.setCurrency(e.target.value as Currency)}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{FR.currencies[c]}</option>)}
        </select>
      </Field>
      <Field label="Décalage de paiement" htmlFor={id("lag")} className={styles.wide}>
        <select id={id("lag")} value={String(draft.lag)} onChange={(e) => f.setLag(Number(e.target.value) as PaymentLag)}>
          {PAYMENT_LAGS.map((l) => <option key={l} value={String(l)}>{BASCULE_FR.lags[l]}</option>)}
        </select>
      </Field>
      {f.error && <p role="alert" className={styles.error}>{f.error}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
}
