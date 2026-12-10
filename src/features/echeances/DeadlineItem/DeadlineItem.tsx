import { Link } from "react-router";
import { Pill } from "../../../components/Pill";
import { formatDay } from "../../../domain/format/format";
import { formatCents } from "../../caisses/format";
import { DEADLINE_LINKS } from "./DeadlineItem.constants";
import type { DeadlineItemProps } from "./DeadlineItem.types";
import styles from "./DeadlineItem.module.css";

export function DeadlineItem({ deadline: d }: DeadlineItemProps) {
  return (
    <li>
      <Link to={DEADLINE_LINKS[d.kind]} className={styles.item} data-testid="deadline-item">
        <span className={styles.date}>{formatDay(d.date)}</span>
        <span className={styles.main}>
          <strong className={styles.title}>{d.title}</strong>
          {d.overdue && <Pill tone="crit">En retard</Pill>}
        </span>
        {d.amount !== null && <span className={`num ${styles.amount}`}>{formatCents(d.amount)}</span>}
      </Link>
    </li>
  );
}
