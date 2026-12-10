import type { Currency } from "../../../domain/model.types";
import type { ExpenseScope, Purchase } from "../../../domain/expenses/expenses.types";
import type { PurchaseInput } from "../../../store/appStore.types";

export interface PurchaseDraft {
  date: string;
  label: string;
  amount: string;
  currency: Currency;
  scope: ExpenseScope;
  categoryId: string;
  notes: string;
}

export interface PurchaseFormProps {
  initial: Purchase | null;
  defaultDate: string;
  onSubmit: (values: PurchaseInput) => void;
  onDelete?: () => void;
  onCancel: () => void;
}
