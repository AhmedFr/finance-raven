import type { ScopeFilter as ScopeFilterValue } from "../../../domain/expenses/expenses.types";

export interface ScopeFilterProps {
  value: ScopeFilterValue;
  onChange: (value: ScopeFilterValue) => void;
}
