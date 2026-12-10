import { useId } from "react";
import { Card } from "../../../components/Card";
import { Field } from "../../../components/Field";
import type { RuleStepSectionProps } from "./RuleStepSection.types";
import styles from "./RuleStepSection.module.css";

export function RuleStepSection({ title, envelopes, envelopeId, onEnvelope, valueLabel, value, onValue }: RuleStepSectionProps) {
  const uid = useId();
  return (
    <Card title={title}>
      <div className={styles.grid}>
        <Field label="Caisse" htmlFor={`${uid}-env`}>
          <select id={`${uid}-env`} value={envelopeId} onChange={(e) => onEnvelope(e.target.value)}>
            <option value="">Aucune</option>
            {envelopes.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
          </select>
        </Field>
        <Field label={valueLabel} htmlFor={`${uid}-value`}>
          <input id={`${uid}-value`} inputMode="decimal" value={value} onChange={(e) => onValue(e.target.value)} />
        </Field>
      </div>
    </Card>
  );
}
