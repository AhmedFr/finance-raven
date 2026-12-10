import type { Debt, DebtInput } from "../../../../domain/debts/debts.types";

export interface DebtDraft {
  creditor: string;
  amount: string;
  startDate: string;
  scheduled: boolean;
  monthlyAmount: string;
  firstDueDate: string;
}

export interface DebtFormProps {
  initial: Debt | null;
  defaultDate: string;
  onSubmit: (input: DebtInput) => void;
  onCancel: () => void;
  onDelete?: () => void;
}
