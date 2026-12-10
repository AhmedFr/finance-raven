import { ShieldCheck } from "lucide-react";
import { Card } from "../../../components/Card";
import { formatCents } from "../format";
import type { ReserveCardProps } from "./ReserveCard.types";
import styles from "./ReserveCard.module.css";

export function ReserveCard({ status, label }: ReserveCardProps) {
  return (
    <Card icon={ShieldCheck} title={label} tone="white">
      <dl className={styles.rows}>
        <div className={styles.row}><dt>En réserve</dt><dd data-testid="reserve-balance">{formatCents(status.balance)}</dd></div>
        <div className={styles.row}><dt>Dû</dt><dd data-testid="reserve-due">{formatCents(status.due)}</dd></div>
      </dl>
      {status.level === "low" && (
        <p role="alert" data-testid="reserve-alert" className={styles.alert}>
          Il manque {formatCents(status.shortfall)} dans ta réserve pour couvrir ce que tu dois.
        </p>
      )}
    </Card>
  );
}
