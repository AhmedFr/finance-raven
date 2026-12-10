import { ArrowDown, ArrowUp } from "lucide-react";
import { Link } from "react-router";
import { formatCents } from "../format";
import { ProgressBar } from "../ProgressBar";
import { envelopeNote } from "./envelopeNote";
import type { EnvelopeRowProps } from "./EnvelopeRow.types";
import styles from "./EnvelopeRow.module.css";

export function EnvelopeRow({ view, first, last, onMove }: EnvelopeRowProps) {
  const { envelope, balance, progress, projection } = view;
  const note = envelopeNote(envelope.goal, projection);
  return (
    <div className={styles.row} data-testid="envelope-row">
      <Link to={`/caisses/${envelope.id}`} className={styles.link}>
        <span className={styles.head}>
          <span className={styles.label}>{envelope.label}</span>
          <span className={styles.amount} data-testid="envelope-amount">{formatCents(balance)}</span>
        </span>
        {envelope.goal !== null && (
          <>
            <span className={styles.goal}>Objectif {formatCents(envelope.goal)}</span>
            <ProgressBar ratio={progress ?? 0} label={`Progression de ${envelope.label}`} />
            {note && <span className={styles.note}>{note}</span>}
          </>
        )}
      </Link>
      <div className={styles.moves}>
        <button type="button" className={styles.move} aria-label={`Monter ${envelope.label}`} disabled={first} onClick={() => onMove(envelope.id, -1)}>
          <ArrowUp size={18} aria-hidden="true" />
        </button>
        <button type="button" className={styles.move} aria-label={`Descendre ${envelope.label}`} disabled={last} onClick={() => onMove(envelope.id, 1)}>
          <ArrowDown size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
