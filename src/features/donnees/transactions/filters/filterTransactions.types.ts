import type { Account, AccountScope } from "../../../../domain/statements/statements.types";

export interface TransactionFilters {
  accountId: string;
  month: string;
  scope: "all" | AccountScope;
  toReconcile: boolean;
  transfers: boolean;
}

export interface FilterContext {
  accounts: Account[];
  suggestedIds: ReadonlySet<string>;
}

