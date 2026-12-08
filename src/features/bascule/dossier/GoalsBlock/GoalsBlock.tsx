import { Card } from "../../../../components/Card";
import { Field } from "../../../../components/Field";
import { PrintValue } from "../PrintValue";
import type { GoalsBlockProps } from "./GoalsBlock.types";
import styles from "./GoalsBlock.module.css";

export function GoalsBlock({ goals, onChange }: GoalsBlockProps) {
  return (
    <Card title="5. Ce qui change le choix" tone="white" className={styles.card}>
      <Field label="Objectifs perso" htmlFor="dossier-goals" hint="Investir dans une activité physique, un mariage, un achat sans prêt, ne plus être salarié : ce qui compte pour choisir un statut.">
        <textarea id="dossier-goals" className={styles.area} rows={4} value={goals} onChange={(e) => onChange(e.target.value)} data-print-hide />
      </Field>
      {goals.trim() !== "" && <PrintValue text={goals} />}
    </Card>
  );
}
