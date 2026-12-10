import { Card } from "../../../components/Card";
import { envelopeNote } from "../EnvelopeRow/envelopeNote";
import { formatCents } from "../format";
import { ProgressBar } from "../ProgressBar";
import type { EnvelopeSummaryProps } from "./EnvelopeSummary.types";
import styles from "./EnvelopeSummary.module.css";

export function EnvelopeSummary({ view }: EnvelopeSummaryProps) {
  const { envelope, balance, progress, projection } = view;
  const note = envelopeNote(envelope.goal, projection);
  return (
    <Card tone="white">
      <p className={styles.amount} data-testid="envelope-amount">{formatCents(balance)}</p>
      {envelope.goal !== null && (
        <>
          <p className={styles.goal}>Objectif {formatCents(envelope.goal)}</p>
          <ProgressBar ratio={progress ?? 0} label={`Progression de ${envelope.label}`} />
          {note && <p className={styles.goal}>{note}</p>}
        </>
      )}
    </Card>
  );
}
