import { Card } from "../../../../components/Card";
import type { SituationBlockProps } from "./SituationBlock.types";
import styles from "./SituationBlock.module.css";

export function SituationBlock({ lines }: SituationBlockProps) {
  return (
    <Card title="1. Situation" tone="white" className={styles.card}>
      <dl className={styles.list}>
        {lines.map((line, i) => (
          <div key={`${line.label}-${i}`} className={styles.line}>
            <dt className={styles.label}>{line.label}</dt>
            <dd className={styles.value}>{line.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
