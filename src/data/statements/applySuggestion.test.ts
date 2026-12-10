import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Suggestion } from "../../domain/reconciliation/reconciliation.types";
import { makeEntry } from "../../domain/testing/fixtures";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { applySuggestion } from "./applySuggestion";
import { createEntryFromTransaction } from "./createEntryFromTransaction";
import { useStatementsStore } from "./statementsStore";

const patchTransactions = vi.fn();

beforeEach(() => {
  patchTransactions.mockReset();
  patchTransactions.mockResolvedValue(undefined);
  useStatementsStore.setState({ patchTransactions });
  useAppStore.setState({ ...initialState("2026-11-01"), onboarded: true, entries: [makeEntry({ id: "e1", status: "prevu", amount: 3000 })] });
});

describe("applySuggestion", () => {
  it("updates the entry with the receipt patch then links the transaction", async () => {
    const suggestion: Suggestion = {
      kind: "receipt", id: "receipt:t1", transactionId: "t1", entryId: "e1", score: 1,
      patch: { status: "recu", date: "2026-11-06", amount: 3000, eurReceived: null },
    };
    await applySuggestion(suggestion);
    expect(useAppStore.getState().entries[0]).toMatchObject({ status: "recu", date: "2026-11-06", amount: 3000 });
    expect(patchTransactions).toHaveBeenCalledWith([{ id: "t1", patch: { entryId: "e1" } }]);
  });

  it("ticks the paid flag then stores the tax payment reference", async () => {
    await applySuggestion({
      kind: "taxPayment", id: "taxPayment:t2", transactionId: "t2", paidKind: "urssaf", key: "m24320-24323", ref: "urssaf:m24320-24323", label: "Paiement URSSAF",
    });
    expect(useAppStore.getState().paid.urssaf["m24320-24323"]).toBe(true);
    expect(patchTransactions).toHaveBeenCalledWith([{ id: "t2", patch: { taxPaymentRef: "urssaf:m24320-24323" } }]);
  });

  it("creates an entry from a transaction and links it", async () => {
    const draft = { ...makeEntry({ status: "recu" }), sourceId: "s1" };
    const { id: _id, ...input } = draft;
    const entry = await createEntryFromTransaction("t3", input);
    expect(useAppStore.getState().entries.some((e) => e.id === entry.id)).toBe(true);
    expect(patchTransactions).toHaveBeenCalledWith([{ id: "t3", patch: { entryId: entry.id } }]);
  });
});

describe("atomicity on patch failure", () => {
  it("leaves the entry untouched when the receipt patch fails", async () => {
    patchTransactions.mockRejectedValue(new Error("offline"));
    const suggestion: Suggestion = {
      kind: "receipt", id: "receipt:t1", transactionId: "t1", entryId: "e1", score: 1,
      patch: { status: "recu", date: "2026-11-06", amount: 3000, eurReceived: null },
    };
    await expect(applySuggestion(suggestion)).rejects.toThrow("offline");
    expect(useAppStore.getState().entries[0].status).toBe("prevu");
  });

  it("creates no entry when the link patch fails", async () => {
    patchTransactions.mockRejectedValue(new Error("offline"));
    const before = useAppStore.getState().entries.length;
    await expect(createEntryFromTransaction("t1", { sourceId: "s", date: "2026-11-06", amount: 1, status: "recu", currency: "EUR", eurReceived: null } as never)).rejects.toThrow("offline");
    expect(useAppStore.getState().entries).toHaveLength(before);
  });
});
