import { useId } from "react";
import { Field } from "../../../../components/Field";
import { proofSummary } from "../proofText";
import { CHOICES, PROOF_ACCEPT } from "./ProofField.constants";
import type { ProofFieldProps } from "./ProofField.types";
import styles from "./ProofField.module.css";

export function ProofField({ draft, existing, onChoice, onReference, onFile }: ProofFieldProps) {
  const uid = useId();
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>Preuve de déclaration</legend>
      <div className={styles.choices}>
        {CHOICES.map(({ value, label }) => (
          <label key={value} className={styles.choice}>
            <input type="radio" name={`${uid}-proof`} value={value} checked={draft.proofChoice === value} onChange={() => onChoice(value)} />
            {label}
          </label>
        ))}
      </div>
      {draft.proofChoice === "file" && (
        <Field label="Fichier de preuve" htmlFor={`${uid}-file`} hint="PDF, PNG, JPEG, TXT ou CSV, 5 Mo maximum.">
          <input id={`${uid}-file`} type="file" accept={PROOF_ACCEPT} onChange={(e) => onFile(e.target.files?.[0] ?? null)} />
          {!draft.file && existing?.kind === "file" && <span className={styles.current}>Actuel : {proofSummary(existing)}</span>}
        </Field>
      )}
      {draft.proofChoice === "reference" && (
        <Field label="Numéro ou texte de référence" htmlFor={`${uid}-ref`}>
          <input id={`${uid}-ref`} value={draft.reference} placeholder="Ex. accusé de réception URSSAF" onChange={(e) => onReference(e.target.value)} />
        </Field>
      )}
    </fieldset>
  );
}
