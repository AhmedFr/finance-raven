import { JOURNAL_KIND_LABELS } from "../../../../domain/journal";
import { formatEventTime } from "../formatEventTime";
import type { JournalEventItemProps } from "./JournalEventItem.types";
import styles from "./JournalEventItem.module.css";

export function JournalEventItem({ event }: JournalEventItemProps) {
  return (
    <li className={styles.item} data-testid="journal-event">
      <div className={styles.head}>
        <span className={styles.kind}>{JOURNAL_KIND_LABELS[event.kind]}</span>
        <time className={styles.time} dateTime={event.at}>{formatEventTime(event.at)}</time>
      </div>
      <p className={styles.summary}>{event.summary}</p>
      {event.changes.length > 0 && (
        <ul className={styles.changes}>
          {event.changes.map((c) => <li key={c.field}>{c.field} : {c.before} → {c.after}</li>)}
        </ul>
      )}
    </li>
  );
}
