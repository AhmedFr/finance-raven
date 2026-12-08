import { useId } from "react";
import { CalendarClock } from "lucide-react";
import { Card } from "../../../../components/Card";
import { Field } from "../../../../components/Field";
import { Pill } from "../../../../components/Pill";
import { formatDay } from "../../../../domain/format/format";
import type { KeyDatesCardProps } from "./KeyDatesCard.types";
import styles from "./KeyDatesCard.module.css";

export function KeyDatesCard({ keyDates, meetingDate, onMeetingDateChange }: KeyDatesCardProps) {
  const inputId = useId();
  return (
    <Card icon={CalendarClock} title="Dates clés">
      <ul className={styles.list}>
        {keyDates.map((k) => (
          <li key={k.id} className={styles.item}>
            <div className={styles.text}>
              <h3 className={styles.title}>{k.title}</h3>
              <p className={styles.detail}>{k.detail}</p>
            </div>
            <Pill tone={k.tone}>{k.date ? formatDay(k.date) : "Selon ton CA"}</Pill>
          </li>
        ))}
        {keyDates.length === 0 && <li className={styles.detail}>Aucune échéance à venir.</li>}
      </ul>
      <Field label="Date du RDV comptable" htmlFor={inputId}>
        <input id={inputId} type="date" value={meetingDate ?? ""} onChange={(e) => onMeetingDateChange(e.target.value || null)} />
      </Field>
    </Card>
  );
}
