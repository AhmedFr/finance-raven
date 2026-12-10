import { CalendarClock, Receipt, Repeat } from "lucide-react";
import type { ExpenseKpisProps } from "./ExpenseKpis.types";
import { KpiTile } from "../../../components/KpiTile";
import { formatDay, formatEur } from "../../../domain/format/format";
import { NO_CHANGE_LABEL, NO_CHANGE_VALUE } from "./ExpenseKpis.constants";
import styles from "./ExpenseKpis.module.css";

export function ExpenseKpis({ kpis }: ExpenseKpisProps) {
  const { next } = kpis;
  return (
    <div className={styles.row}>
      <div data-testid="kpi-spent-month">
        <KpiTile icon={Receipt} label="Dépensé ce mois-ci" value={formatEur(kpis.spentThisMonth)} />
      </div>
      <div data-testid="kpi-subs-now">
        <KpiTile icon={Repeat} label="Abonnements par mois" value={formatEur(kpis.monthlyNow)} />
      </div>
      <div data-testid="kpi-subs-next" className={styles.wide}>
        {next ? (
          <KpiTile icon={CalendarClock} label={`Après le ${formatDay(next.change.effectiveDate)}`} value={formatEur(next.monthlyAfter)} />
        ) : (
          <KpiTile icon={CalendarClock} label={NO_CHANGE_LABEL} value={NO_CHANGE_VALUE} />
        )}
      </div>
    </div>
  );
}
