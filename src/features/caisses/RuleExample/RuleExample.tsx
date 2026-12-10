import { useId } from "react";
import { Card } from "../../../components/Card";
import { Field } from "../../../components/Field";
import { formatCents } from "../format";
import type { RuleExampleProps } from "./RuleExample.types";
import styles from "./RuleExample.module.css";

export function RuleExample({ gross, onGross, result }: RuleExampleProps) {
  const uid = useId();
  return (
    <Card title="Exemple" tone="white">
      <Field label="Exemple sur un encaissement de" htmlFor={uid}>
        <input id={uid} inputMode="decimal" value={gross} onChange={(e) => onGross(e.target.value)} />
      </Field>
      <ul className={styles.list}>
        {result.lines.map((l) => (
          <li key={l.envelopeId} className={styles.row} data-testid="example-line">
            <span>{l.label}{l.capped ? " (objectif atteint)" : ""}</span>
            <span className={styles.amount}>{formatCents(l.amount)}</span>
          </li>
        ))}
        <li className={styles.row} data-testid="example-unallocated">
          <span>Non affecté</span>
          <span className={styles.amount}>{formatCents(result.unallocated)}</span>
        </li>
      </ul>
    </Card>
  );
}
