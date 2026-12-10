import { useId } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import form from "./DeclarationForm.module.css";
import { ProofField } from "../ProofField";
import type { DeclarationFormProps } from "./DeclarationForm.types";
import { useDeclarationForm } from "./useDeclarationForm";

export function DeclarationForm(props: DeclarationFormProps) {
  const f = useDeclarationForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  const existing = props.row.declaration;
  return (
    <form className={form.form} onSubmit={f.submit} noValidate>
      <Field label="CA déclaré" htmlFor={id("ca")} hint="En euros, tel que déclaré à l'URSSAF.">
        <input id={id("ca")} inputMode="decimal" value={draft.declaredCa} onChange={(e) => f.set("declaredCa", e.target.value)} />
      </Field>
      <Field label="Cotisations déclarées" htmlFor={id("contrib")} hint="Facultatif.">
        <input id={id("contrib")} inputMode="decimal" value={draft.declaredContributions} onChange={(e) => f.set("declaredContributions", e.target.value)} />
      </Field>
      <Field label="Déclarée le" htmlFor={id("filed")}>
        <input id={id("filed")} type="date" value={draft.filedOn} onChange={(e) => f.set("filedOn", e.target.value)} />
      </Field>
      <ProofField
        draft={draft} existing={existing?.proof ?? null}
        onChoice={(c) => f.set("proofChoice", c)} onReference={(t) => f.set("reference", t)} onFile={(file) => f.set("file", file)}
      />
      {f.error && <p role="alert" className={form.error}>{f.error}</p>}
      <div className={form.actions}>
        {existing && <Button variant="danger" onClick={() => void f.requestDelete()} disabled={f.busy}>{f.armedDelete ? "Confirmer la suppression" : "Supprimer"}</Button>}
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary" disabled={f.busy}>Enregistrer</Button>
      </div>
    </form>
  );
}
