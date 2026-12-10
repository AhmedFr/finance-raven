import type { UncategorizedItem } from "../../../../domain/budget/budget.types";

export function filterQueueItems(items: UncategorizedItem[], includeInflows: boolean): UncategorizedItem[] {
  return includeInflows ? items : items.filter((i) => i.transaction.amount < 0);
}
