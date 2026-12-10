import type { Account, Transaction } from "../statements/statements.types";

export const isPersonal = (tx: Transaction, accountsById: ReadonlyMap<string, Account>): boolean =>
  tx.transferPairId === null && accountsById.get(tx.accountId)?.scope === "perso";

export const indexAccounts = (accounts: readonly Account[]): Map<string, Account> => new Map(accounts.map((a) => [a.id, a]));
