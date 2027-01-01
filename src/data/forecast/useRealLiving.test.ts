import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { monthIndex } from "../../domain/dates/dates";
import type { Account, Transaction } from "../../domain/statements/statements.types";
import { useStatementsStore } from "../statements/statementsStore";
import { useRealLiving } from "./useRealLiving";

vi.mock("../statements/useStatementsData", () => ({ useStatementsData: () => useStatementsStore() }));

const account = (id: string, scope: "perso" | "pro"): Account => ({
  id, bank: "b", label: id, currency: "EUR", scope, kind: "courant", openingBalance: null,
});
const tx = (date: string, amount: number, accountId = "me"): Transaction => ({
  id: `${accountId}-${date}-${amount}`, accountId, statementId: null, date, amount, currency: "EUR", rawLabel: "x",
  counterparty: null, fingerprint: "f", categoryId: null, categoryRuleId: null, transferPairId: null, entryId: null,
  taxPaymentRef: null,
} as Transaction);

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2027, 2, 15), toFake: ["Date"] });
  useStatementsStore.getState().reset();
});

describe("useRealLiving", () => {
  it("keeps personal outflows of past months only", () => {
    useStatementsStore.setState({
      accounts: [account("me", "perso"), account("work", "pro")],
      transactions: [tx("2027-01-05", -40), tx("2027-01-20", -60), tx("2027-02-05", -10, "work"), tx("2027-03-02", -99)],
    });
    const { result } = renderHook(() => useRealLiving(2027));
    expect(result.current).toEqual({ [monthIndex(2027, 1)]: 100 });
  });
});
