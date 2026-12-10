import { useId } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import form from "../formStyles.module.css";
import type { RuleDraftFields, RuleFormProps } from "./RuleForm.types";
import { useRuleForm } from "./useRuleForm";

export function RuleForm(props: RuleFormProps) {
  const f = useRuleForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  return (
    <form className={form.form} onSubmit={f.submit} noValidate>
      <Field label="Le libellé contient" htmlFor={id("match")}>
        <input id={id("match")} value={f.draft.match} placeholder="Ex. EDF" onChange={(e) => f.set("match", e.target.value)} />
      </Field>
      <Field label="Catégorie" htmlFor={id("category")}>
        <select id={id("category")} value={f.draft.categoryId} onChange={(e) => f.set("categoryId", e.target.value)}>
          {props.categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </Field>
      <Field label="Compte" htmlFor={id("account")}>
        <select id={id("account")} value={f.draft.accountId} onChange={(e) => f.set("accountId", e.target.value)}>
          <option value="">Tous les comptes</option>
          {props.accounts.map((a) => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </Field>
      <Field label="Sens" htmlFor={id("sign")}>
        <select id={id("sign")} value={f.draft.sign} onChange={(e) => f.set("sign", e.target.value as RuleDraftFields["sign"])}>
          <option value="">Tous</option>
          <option value="debit">Dépenses</option>
          <option value="credit">Entrées</option>
        </select>
      </Field>
      {f.error && <p role="alert" className={form.error}>{f.error}</p>}
      <div className={form.actions}>
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
}
