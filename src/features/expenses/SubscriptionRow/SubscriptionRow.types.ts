import type { Subscription } from "../../../domain/expenses/expenses.types";

export interface SubscriptionRowProps {
  subscription: Subscription;
  today: string;
  paid?: boolean;
  confirmingDelete: boolean;
  onEdit: () => void;
  onChangePrice: () => void;
  onCancelSubscription: () => void;
  onDelete: () => void;
  onCancelDelete: () => void;
}
