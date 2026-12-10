import type { Subscription, SubscriptionPrice } from "../../../domain/expenses/expenses.types";
import type { PriceInput } from "../../../store/appStore.types";

export interface PriceChangeFormProps {
  subscription: Subscription;
  today: string;
  onSubmit: (price: PriceInput) => void;
  onCancel: () => void;
}

export interface PriceChangeFormArgs {
  current: SubscriptionPrice;
  today: string;
  endDate: string | null;
  onSubmit: (price: PriceInput) => void;
}
