import { CalendarClock } from "lucide-react";
import type { UpcomingChangesProps } from "./UpcomingChanges.types";
import { Card } from "../../../components/Card";
import { describeChange } from "../../../domain/expenses/expenseFormat";
import styles from "./UpcomingChanges.module.css";

export function UpcomingChanges({ changes }: UpcomingChangesProps) {
  return (
    <Card title="Changements à venir" icon={CalendarClock}>
      {changes.length === 0 ? (
        <p className={styles.empty}>Aucun changement prévu.</p>
      ) : (
        <ul className={styles.list} role="list" aria-label="Changements à venir">
          {changes.map((c) => (
            <li key={`${c.kind}-${c.subscriptionId}-${c.date}`} className={styles.item} data-testid="upcoming-change">
              {describeChange(c)}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
