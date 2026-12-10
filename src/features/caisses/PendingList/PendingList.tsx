import { Inbox } from "lucide-react";
import { Button } from "../../../components/Button";
import { Card } from "../../../components/Card";
import { formatDay } from "../../../domain/format/format";
import { formatCents } from "../format";
import type { PendingListProps } from "./PendingList.types";
import styles from "./PendingList.module.css";

export function PendingList({ rows, onDistribute, onDismiss }: PendingListProps) {
  if (rows.length === 0) return null;
  return (
    <Card icon={Inbox} title="À répartir" tone="white">
      <ul className={styles.list}>
        {rows.map((row) => (
          <li key={row.key} className={styles.row} data-testid="pending-proposal">
            <div className={styles.text}>
              <span className={styles.title}>{row.title}</span>
              <span className={styles.sub}>{row.date ? formatDay(row.date) : ""}{row.amount !== null ? ` · ${formatCents(row.amount)}` : ""}</span>
            </div>
            <div className={styles.actions}>
              <Button variant="primary" size="sm" onClick={() => onDistribute(row)}>Répartir</Button>
              <Button variant="ghost" size="sm" onClick={() => onDismiss(row)}>Ignorer</Button>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
