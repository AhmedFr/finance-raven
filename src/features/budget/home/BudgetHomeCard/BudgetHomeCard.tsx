import { useBudgetView } from "../../../../data/budget";
import { monthOf } from "../../../../domain/budget";
import { todayIso } from "../../../../domain/dates/dates";
import { filterQueueItems } from "../../month/UncategorizedQueue/filterQueueItems";
import { BudgetHomeCardView } from "../BudgetHomeCardView";

export function BudgetHomeCard() {
  const view = useBudgetView(monthOf(todayIso()));
  return (
    <BudgetHomeCardView
      total={view.budget.total}
      target={view.budget.totalTarget}
      toClassify={filterQueueItems(view.budget.uncategorized, false).length}
      hasAccounts={view.hasAccounts}
    />
  );
}
