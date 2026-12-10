import { useId } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import form from "../formStyles.module.css";
import { SCOPE_LABELS, SCOPES } from "./CategoryForm.constants";
import type { CategoryFormProps } from "./CategoryForm.types";
import { useCategoryForm } from "./useCategoryForm";

export function CategoryForm(props: CategoryFormProps) {
  const f = useCategoryForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  return (
    <form className={form.form} onSubmit={f.submit} noValidate>
      <Field label="Nom" htmlFor={id("label")}>
        <input id={id("label")} value={f.draft.label} placeholder="Ex. Courses" onChange={(e) => f.set("label", e.target.value)} />
      </Field>
      <Field label="Usage" htmlFor={id("scope")}>
        <select id={id("scope")} value={f.draft.scope} onChange={(e) => f.set("scope", e.target.value as "perso" | "pro")}>
          {SCOPES.map((s) => <option key={s} value={s}>{SCOPE_LABELS[s]}</option>)}
        </select>
      </Field>
      <Field label="Objectif mensuel (€)" htmlFor={id("target")} hint="Facultatif">
        <input id={id("target")} inputMode="decimal" value={f.draft.target} onChange={(e) => f.set("target", e.target.value)} />
      </Field>
      {f.error && <p role="alert" className={form.error}>{f.error}</p>}
      <div className={form.actions}>
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
}
