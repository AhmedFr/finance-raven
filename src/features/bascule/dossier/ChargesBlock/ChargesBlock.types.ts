import type { ProExpensesYear } from "../../../../domain/expenses/expenses.types";
import type { AnnualCharge } from "../../../../domain/model.types";
import type { ChargeInput } from "../../../../store/appStore.types";

export interface ChargesBlockProps {
  charges: AnnualCharge[];
  proExpenses: ProExpensesYear[];
  defaultYear: number;
  onAdd: (input: ChargeInput) => void;
  onChange: (id: string, patch: Partial<ChargeInput>) => void;
  onRemove: (id: string) => void;
}
