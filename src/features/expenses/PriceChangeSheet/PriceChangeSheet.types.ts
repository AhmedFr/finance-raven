import type { Subscription } from "../../../domain/expenses/expenses.types";

export interface PriceChangeSheetProps {
  subscription: Subscription | null;
  today: string;
  onClose: () => void;
}
