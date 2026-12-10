import { monthOf } from "../../domain/budget";
import { useLinkedPurchaseIds, usePaidSubscriptionIds } from "../../data/budget";

export function useExpenseLinks(today: string) {
  const paidSubscriptionIds = usePaidSubscriptionIds(monthOf(today));
  const linkedPurchaseIds = useLinkedPurchaseIds();
  return { paidSubscriptionIds, linkedPurchaseIds };
}
