import type { Subscription } from "../../../domain/expenses/expenses.types";

export interface CancelSheetProps {
  subscription: Subscription | null;
  today: string;
  onClose: () => void;
}
