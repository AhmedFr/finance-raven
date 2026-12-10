import type { Subscription } from "../../../domain/expenses/expenses.types";

export interface CancelFormProps {
  subscription: Subscription;
  today: string;
  onSubmit: (endDate: string) => void;
  onResume: () => void;
  onCancel: () => void;
}

export interface CancelFormArgs {
  subscription: Subscription;
  today: string;
  onSubmit: (endDate: string) => void;
}
