import { useId } from "react";
import { Button } from "../../../../components/Button";
import { Field } from "../../../../components/Field";
import { CURRENCIES, FR } from "../../../../i18n/fr";
import type { Currency } from "../../../../domain/model.types";
import type { CsvDelimiter, DateFormat, DecimalSeparator, TextEncodingId } from "../../../../domain/statements/statements.types";
import { DATE_FORMATS, DECIMALS, DELIMITERS, ENCODINGS } from "./ColumnMappingForm.constants";
import type { ColumnMappingFormProps, MappingDraft } from "./ColumnMappingForm.types";
import { useColumnMappingForm } from "./useColumnMappingForm";
import styles from "./ColumnMappingForm.module.css";

const COLUMN_FIELDS: { key: keyof MappingDraft; label: string }[] = [
  { key: "date", label: "Colonne date" },
  { key: "amount", label: "Colonne montant" },
  { key: "debit", label: "Colonne débit" },
  { key: "credit", label: "Colonne crédit" },
  { key: "label", label: "Colonne libellé" },
  { key: "counterparty", label: "Colonne contrepartie" },
  { key: "balance", label: "Colonne solde" },
];

export function ColumnMappingForm(props: ColumnMappingFormProps) {
  const f = useColumnMappingForm(props);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const { draft } = f;
  const error = f.error ?? props.message;
  return (
    <form className={styles.form} onSubmit={f.submit} noValidate data-testid="column-mapping">
      <Field label="Banque" htmlFor={id("bank")} className={styles.wide}>
        <input id={id("bank")} value={draft.bank} placeholder="Ex. Ma banque" onChange={(e) => f.set("bank", e.target.value)} />
      </Field>
      <Field label="Séparateur" htmlFor={id("delimiter")}>
        <select id={id("delimiter")} value={draft.delimiter} onChange={(e) => f.set("delimiter", e.target.value as CsvDelimiter)}>
          {DELIMITERS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <Field label="Encodage" htmlFor={id("encoding")}>
        <select id={id("encoding")} value={draft.encoding} onChange={(e) => f.set("encoding", e.target.value as TextEncodingId)}>
          {ENCODINGS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <Field label="Séparateur décimal" htmlFor={id("decimal")}>
        <select id={id("decimal")} value={draft.decimal} onChange={(e) => f.set("decimal", e.target.value as DecimalSeparator)}>
          {DECIMALS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </Field>
      <Field label="Format de date" htmlFor={id("dateFormat")}>
        <select id={id("dateFormat")} value={draft.dateFormat} onChange={(e) => f.set("dateFormat", e.target.value as DateFormat)}>
          {DATE_FORMATS.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </Field>
      {COLUMN_FIELDS.map(({ key, label }) => (
        <Field key={key} label={label} htmlFor={id(key)}>
          <select id={id(key)} value={draft[key]} onChange={(e) => f.set(key, e.target.value as never)}>
            <option value="">Aucune</option>
            {f.headers.map((h) => <option key={h} value={h}>{h}</option>)}
          </select>
        </Field>
      ))}
      <Field label="Devise" htmlFor={id("currency")}>
        <select id={id("currency")} value={draft.currency} onChange={(e) => f.set("currency", e.target.value as Currency)}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{FR.currencies[c]}</option>)}
        </select>
      </Field>
      {error && <p role="alert" className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={props.onCancel}>Annuler</Button>
        <Button type="submit" variant="primary">Lire le fichier</Button>
      </div>
    </form>
  );
}
