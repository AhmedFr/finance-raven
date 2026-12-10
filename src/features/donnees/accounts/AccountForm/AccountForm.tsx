import { useId } from "react";
import type { Currency } from "../../../../domain/model.types";
import type { AccountKind, AccountScope } from "../../../../domain/statements/statements.types";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import { CURRENCIES, FR } from "../../../../i18n/fr";
import { KIND_LABELS, KINDS, SCOPE_LABELS, SCOPES } from "./AccountForm.constants";
import type { AccountFormProps } from "./AccountForm.types";
import { useAccountForm } from "./useAccountForm";
import styles from "./AccountForm.module.css";

export function AccountForm(props: AccountFormProps) {
  const f = useAccountForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  const error = f.error ?? props.error ?? null;
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate>
      <Field label="Banque" htmlFor={id("bank")}>
        <input id={id("bank")} value={draft.bank} placeholder="Ex. Wise" onChange={(e) => f.set("bank", e.target.value)} />
      </Field>
      <Field label="Nom du compte" htmlFor={id("label")}>
        <input id={id("label")} value={draft.label} placeholder="Ex. Wise EUR" onChange={(e) => f.set("label", e.target.value)} />
      </Field>
      <Field label="Devise" htmlFor={id("currency")}>
        <select id={id("currency")} value={draft.currency} onChange={(e) => f.set("currency", e.target.value as Currency)}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{FR.currencies[c]}</option>)}
        </select>
      </Field>
      <Field label="Usage" htmlFor={id("scope")}>
        <select id={id("scope")} value={draft.scope} onChange={(e) => f.set("scope", e.target.value as AccountScope)}>
          {SCOPES.map((s) => <option key={s} value={s}>{SCOPE_LABELS[s]}</option>)}
        </select>
      </Field>
      <Field label="Type" htmlFor={id("kind")} className={styles.wide}>
        <select id={id("kind")} value={draft.kind} onChange={(e) => f.set("kind", e.target.value as AccountKind)}>
          {KINDS.map((k) => <option key={k} value={k}>{KIND_LABELS[k]}</option>)}
        </select>
      </Field>
      <Field label="Solde d'ouverture" htmlFor={id("amount")} hint="Facultatif">
        <input id={id("amount")} inputMode="decimal" value={draft.openingAmount} onChange={(e) => f.set("openingAmount", e.target.value)} />
      </Field>
      <Field label="Date du solde d'ouverture" htmlFor={id("date")}>
        <input id={id("date")} type="date" value={draft.openingDate} onChange={(e) => f.set("openingDate", e.target.value)} />
      </Field>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        {props.onDelete && <Button variant="danger" onClick={props.onDelete}>Supprimer le compte</Button>}
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
}
