import type { FxToEur } from "../../../domain/expenses/expenses.types";
import type { PurchaseGroup } from "../groupPurchases";

export interface PurchaseSectionProps {
  groups: PurchaseGroup[];
  fx: FxToEur;
  linkedIds?: ReadonlySet<string>;
  onAdd: () => void;
  onOpen: (id: string) => void;
}
