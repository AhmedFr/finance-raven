import { formatEur } from "../../../domain/format/format";
import { goalStatus } from "../format";
import type { GoalListProps } from "./GoalList.types";
import styles from "./GoalList.module.css";

export function GoalList({ year, goals }: GoalListProps) {
  if (goals.length === 0) return null;
  return (
    <section className={styles.section} aria-label="Objectifs">
      <h2 className={styles.title}>Tes objectifs</h2>
      <ul className={styles.list}>
        {goals.map((goal) => (
          <li key={goal.envelopeId} className={styles.row} data-testid="plan-goal">
            <span className={styles.name}>{goal.label}</span>
            <span className={styles.amount}>{formatEur(goal.goal)}</span>
            <span className={styles.status}>{goalStatus(goal, year)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
