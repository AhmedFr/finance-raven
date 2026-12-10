import type { FxToEur, Purchase } from "../../../domain/expenses/expenses.types";

export interface PurchaseRowProps {
  purchase: Purchase;
  fx: FxToEur;
  onOpen: () => void;
}
