import type { Subscription } from "../../../domain/expenses/expenses.types";

export interface SubscriptionSheetProps {
  open: boolean;
  subscription: Subscription | null;
  today: string;
  onClose: () => void;
}
