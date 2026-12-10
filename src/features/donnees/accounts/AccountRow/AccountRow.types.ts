import type { Account } from "../../../../domain/statements/statements.types";

export interface AccountBalanceView {
  amount: number;
  date: string;
  source: "releve" | "calcul";
}

export interface AccountRowProps {
  account: Account;
  balance: AccountBalanceView | null;
  lastStatement: string | null;
  onOpen: () => void;
}
