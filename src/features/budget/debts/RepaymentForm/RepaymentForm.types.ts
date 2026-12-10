import type { RepaymentInput } from "../../../../domain/debts/debts.types";

export interface RepaymentFormProps {
  defaultDate: string;
  onSubmit: (input: RepaymentInput) => void;
}
