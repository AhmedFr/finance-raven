import { useBudgetView } from "../../../data/budget";
import { DASHBOARD_DEADLINE_DAYS } from "../../../domain/dashboard";
import { monthOf } from "../../../domain/budget";
import { todayIso } from "../../../domain/dates/dates";
import { usePendingRows } from "../../../features/caisses/model/usePendingRows";
import { filterQueueItems } from "../../../features/budget/month/UncategorizedQueue/filterQueueItems";
import { useControlData } from "../../../features/controle/useControlData";
import { useDeadlines } from "../../../features/echeances/useDeadlines";
import type { NavBadges } from "../navigation.types";

export function useNavBadges(): NavBadges {
  const { deadlines } = useDeadlines(DASHBOARD_DEADLINE_DAYS);
  const { points } = useControlData();
  const pending = usePendingRows();
  const view = useBudgetView(monthOf(todayIso()));
  return {
    deadlinesOverdue: deadlines.filter((d) => d.overdue).length,
    controlTodo: points.filter((p) => p.status === "todo").length,
    toDistribute: pending.length,
    toClassify: filterQueueItems(view.budget.uncategorized, false).length,
  };
}
