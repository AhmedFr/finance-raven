import type { Currency } from "../../../../domain/model.types";
import type { Account, AccountKind, AccountScope } from "../../../../domain/statements/statements.types";

export interface AccountDraft {
  bank: string;
  label: string;
  currency: Currency;
  scope: AccountScope;
  kind: AccountKind;
  openingAmount: string;
  openingDate: string;
}

export interface AccountFormProps {
  initial: Account | null;
  error?: string | null;
  onSubmit: (account: Account) => void;
  onCancel: () => void;
  onDelete?: () => void;
}
