import type { DebtRepayment } from "../../../../domain/debts/debts.types";

export interface RepaymentListProps {
  repayments: DebtRepayment[];
  onRemove: (id: string) => void;
}
