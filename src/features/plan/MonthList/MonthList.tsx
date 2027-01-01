import { showsUnallocated } from "../format";
import { MonthBlock } from "./MonthBlock";
import type { MonthListProps } from "./MonthList.types";
import styles from "./MonthList.module.css";

export function MonthList({ year, months, envelopes, hasSplit }: MonthListProps) {
  const showUnallocated = showsUnallocated(months, envelopes.length, hasSplit);
  return (
    <section className={styles.section} aria-label="Détail mois par mois">
      <h2 className={styles.title}>Mois par mois en {year}</h2>
      {months.map((month) => (
        <MonthBlock key={month.monthIndex} month={month} envelopes={envelopes} showUnallocated={showUnallocated} />
      ))}
    </section>
  );
}
