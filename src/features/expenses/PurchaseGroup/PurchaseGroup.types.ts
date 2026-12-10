import type { FxToEur } from "../../../domain/expenses/expenses.types";
import type { PurchaseGroup as PurchaseGroupData } from "../groupPurchases";

export interface PurchaseGroupProps {
  group: PurchaseGroupData;
  fx: FxToEur;
  linkedIds?: ReadonlySet<string>;
  onOpen: (id: string) => void;
}
