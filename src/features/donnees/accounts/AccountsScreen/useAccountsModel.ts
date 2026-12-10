import { useMemo } from "react";
import type { Account } from "../../../../domain/statements/statements.types";
import { accountBalance, lastStatementDate } from "../../../../domain/statements";
import { useStatementsData } from "../../data";
import type { AccountRowProps } from "../AccountRow/AccountRow.types";

export interface AccountRowModel {
  account: Account;
  balance: AccountRowProps["balance"];
  lastStatement: string | null;
}

export function useAccountsModel() {
  const data = useStatementsData();
  const rows = useMemo<AccountRowModel[]>(
    () =>
      data.accounts.map((account) => ({
        account,
        balance: accountBalance(
          account,
          data.balances.filter((b) => b.accountId === account.id),
          data.transactions.filter((t) => t.accountId === account.id),
        ),
        lastStatement: lastStatementDate(account.id, data.statements),
      })),
    [data.accounts, data.balances, data.transactions, data.statements],
  );
  return { status: data.status, error: data.error, rows };
}
