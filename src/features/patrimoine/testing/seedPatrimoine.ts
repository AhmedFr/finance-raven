import { useAppStore } from "../../../store/appStore";
import type { Account, BalanceSnapshot } from "../../../domain/statements/statements.types";
import { seedStatements } from "../../donnees/testing/seedStatements";
import { ASSET_FIXTURE } from "./patrimoineFixtures";

const account = (over: Partial<Account>): Account => ({
  id: "c1", bank: "Banque Test", label: "Compte pro", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null, ...over,
});

const snapshot = (over: Partial<BalanceSnapshot>): BalanceSnapshot => ({
  id: "s1", accountId: "c1", statementId: null, date: "2026-12-10", amount: 5000, source: "releve", ...over,
});

export function seedPatrimoine(options: { withMissingAccount?: boolean } = {}) {
  const accounts = [account({})];
  if (options.withMissingAccount) accounts.push(account({ id: "c2", label: "Livret", kind: "epargne" }));
  seedStatements({ accounts, balances: [snapshot({})] });
  useAppStore.setState({ patrimoine: { assets: [ASSET_FIXTURE] } });
}
