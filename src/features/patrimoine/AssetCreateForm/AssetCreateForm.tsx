import { useId, useState, type FormEvent } from "react";
import { Button } from "../../../components/Button";
import { Field } from "../../../components/Field";
import { ASSET_KIND_LABELS, ASSET_KINDS, type AssetKind } from "../../../domain/assets";
import { draftToValue } from "../assetDraft";
import type { AssetCreateFormProps } from "./AssetCreateForm.types";
import styles from "./AssetCreateForm.module.css";

export function AssetCreateForm({ today, onSubmit, onCancel }: AssetCreateFormProps) {
  const uid = useId();
  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<AssetKind>("immobilier");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today);
  const [error, setError] = useState<string | null>(null);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (label.trim() === "") return setError("Donne un nom au bien.");
    const value = draftToValue({ amount, date });
    if (!value.ok) return setError(value.error);
    if (!onSubmit({ label: label.trim(), kind, value: value.input })) setError("Ce bien n'a pas pu être enregistré.");
  };
  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <Field label="Nom" htmlFor={`${uid}-label`} className={styles.wide}>
        <input id={`${uid}-label`} value={label} placeholder="Ex. Appartement" onChange={(e) => setLabel(e.target.value)} />
      </Field>
      <Field label="Type" htmlFor={`${uid}-kind`} className={styles.wide}>
        <select id={`${uid}-kind`} value={kind} onChange={(e) => setKind(e.target.value as AssetKind)}>
          {ASSET_KINDS.map((k) => <option key={k} value={k}>{ASSET_KIND_LABELS[k]}</option>)}
        </select>
      </Field>
      <Field label="Valeur (€)" htmlFor={`${uid}-amount`}>
        <input id={`${uid}-amount`} inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} />
      </Field>
      <Field label="Date de la valeur" htmlFor={`${uid}-date`}>
        <input id={`${uid}-date`} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Enregistrer</Button>
      </div>
    </form>
  );
}
