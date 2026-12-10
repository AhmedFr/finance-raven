import type { Account } from "../../../../domain/statements/statements.types";
import type { TransactionFilters as Filters } from "../filters";

export interface TransactionFiltersProps {
  accounts: Account[];
  value: Filters;
  onChange: (patch: Partial<Filters>) => void;
}
