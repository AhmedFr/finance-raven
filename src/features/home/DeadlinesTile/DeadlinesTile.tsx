import { CalendarClock } from "lucide-react";
import { Link } from "react-router";
import { Card } from "../../../components/Card";
import { DASHBOARD_DEADLINE_COUNT } from "../../../domain/dashboard";
import { DeadlineItem } from "../../echeances/DeadlineItem";
import tile from "../tileLink.module.css";
import styles from "./DeadlinesTile.module.css";
import type { DeadlinesTileProps } from "./DeadlinesTile.types";

export function DeadlinesTile({ deadlines }: DeadlinesTileProps) {
  const shown = deadlines.slice(0, DASHBOARD_DEADLINE_COUNT);
  return (
    <div className={tile.slot} data-testid="dashboard-deadlines">
      <Card icon={CalendarClock} title="Prochaines échéances" tone="white">
        {shown.length === 0 ? (
          <p className={tile.empty}>Aucune échéance dans les 60 prochains jours.</p>
        ) : (
          <ul className={styles.list}>
            {shown.map((d) => <DeadlineItem key={d.id} deadline={d} />)}
          </ul>
        )}
        <Link to="/echeances" className={tile.link}>Toutes les échéances</Link>
      </Card>
    </div>
  );
}
