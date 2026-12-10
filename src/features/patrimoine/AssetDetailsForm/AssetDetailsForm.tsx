import { useId, useState, type FormEvent } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { ASSET_KIND_LABELS, ASSET_KINDS, type AssetKind } from "../../../domain/assets";
import type { AssetDetailsFormProps } from "./AssetDetailsForm.types";
import styles from "./AssetDetailsForm.module.css";

export function AssetDetailsForm({ asset, onSave }: AssetDetailsFormProps) {
  const uid = useId();
  const [label, setLabel] = useState(asset.label);
  const [kind, setKind] = useState<AssetKind>(asset.kind);
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (label.trim() === "") return setError("Donne un nom au bien.");
    setError(null);
    onSave({ label: label.trim(), kind });
  };
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field label="Nom" htmlFor={`${uid}-label`}>
        <input id={`${uid}-label`} value={label} onChange={(e) => setLabel(e.target.value)} />
      </Field>
      <Field label="Type" htmlFor={`${uid}-kind`}>
        <select id={`${uid}-kind`} value={kind} onChange={(e) => setKind(e.target.value as AssetKind)}>
          {ASSET_KINDS.map((k) => <option key={k} value={k}>{ASSET_KIND_LABELS[k]}</option>)}
        </select>
      </Field>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div><Button type="submit" variant="primary">Enregistrer</Button></div>
    </form>
  );
}
