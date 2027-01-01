import { showsUnallocated } from "../format";
import { MonthRow } from "./MonthRow";
import { TableHead } from "./TableHead";
import { TotalRow } from "./TotalRow";
import type { MonthTableProps } from "./MonthTable.types";
import styles from "./MonthTable.module.css";

export function MonthTable({ year, months, totals, envelopes, hasSplit }: MonthTableProps) {
  const showUnallocated = showsUnallocated(months, envelopes.length, hasSplit);
  return (
    <div className={styles.scroll} role="region" aria-label="Détail mois par mois" tabIndex={0}>
      <table className={styles.table}>
        <caption className={styles.caption}>Mois par mois en {year}</caption>
        <TableHead envelopes={envelopes} showUnallocated={showUnallocated} />
        <tbody>
          {months.map((month) => (
            <MonthRow key={month.monthIndex} month={month} envelopes={envelopes} showUnallocated={showUnallocated} />
          ))}
        </tbody>
        <tfoot>
          <TotalRow year={year} months={months} totals={totals} envelopes={envelopes} showUnallocated={showUnallocated} />
        </tfoot>
      </table>
    </div>
  );
}
