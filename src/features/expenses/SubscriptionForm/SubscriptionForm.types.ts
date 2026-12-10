import type { ExpenseScope, Subscription } from "../../../domain/expenses/expenses.types";
import type { PriceInput } from "../../../store/appStore.types";
import type { PriceDraft } from "../PriceFields";

export interface SubscriptionDraft extends PriceDraft {
  label: string;
  scope: ExpenseScope;
  categoryId: string;
}

export interface SubscriptionFormValues {
  label: string;
  scope: ExpenseScope;
  categoryId: string;
  price: PriceInput | null;
}

export interface SubscriptionFormProps {
  initial: Subscription | null;
  today: string;
  onSubmit: (values: SubscriptionFormValues) => void;
  onRemovePrice: (priceId: string) => void;
  onCancel: () => void;
}
