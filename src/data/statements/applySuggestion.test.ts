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
    await expect(createEntryFromTransaction("t1", { sourceId: "s", label: "x", date: "2026-11-06", amount: 1, status: "recu", currency: "EUR", eurReceived: null } as never)).rejects.toThrow("offline");
    expect(useAppStore.getState().entries).toHaveLength(before);
  });
});

describe("journal", () => {
  const kinds = () => useAppStore.getState().control.journal.events.map((e) => e.kind);

  it("records a reconciliation after a confirmed receipt", async () => {
    useStatementsStore.setState({ transactions: [{ id: "t1", rawLabel: "VIR ACME", date: "2026-11-06", amount: 3000, currency: "EUR" } as never] });
    await applySuggestion({
      kind: "receipt", id: "receipt:t1", transactionId: "t1", entryId: "e1", score: 1,
      patch: { status: "recu", date: "2026-11-06", amount: 3000, eurReceived: null },
    });
    expect(kinds()).toEqual(["entry_edited", "reconciliation_confirmed"]);
    const event = useAppStore.getState().control.journal.events[1];
    expect(event.subjectId).toBe("e1");
    expect(event.summary).toContain("VIR ACME");
  });

  it("records a reconciliation after a confirmed tax payment", async () => {
    await applySuggestion({
      kind: "taxPayment", id: "taxPayment:t2", transactionId: "t2", paidKind: "urssaf", key: "k", ref: "urssaf:k", label: "Paiement URSSAF",
    });
    expect(kinds()).toEqual(["reconciliation_confirmed"]);
    expect(useAppStore.getState().control.journal.events[0].subjectId).toBe("urssaf:k");
  });

  it("records the creation then the link when an entry is created from a transaction", async () => {
    const { id: _id, ...input } = { ...makeEntry({ status: "recu" }), sourceId: "s1" };
    const entry = await createEntryFromTransaction("t3", input);
    expect(kinds()).toEqual(["entry_created", "reconciliation_confirmed"]);
    expect(useAppStore.getState().control.journal.events[1].subjectId).toBe(entry.id);
  });

  it("records no reconciliation when the link patch fails", async () => {
    patchTransactions.mockRejectedValue(new Error("offline"));
    const suggestion: Suggestion = {
      kind: "receipt", id: "receipt:t1", transactionId: "t1", entryId: "e1", score: 1,
      patch: { status: "recu", date: "2026-11-06", amount: 3000, eurReceived: null },
    };
    await expect(applySuggestion(suggestion)).rejects.toThrow("offline");
    expect(kinds()).toEqual([]);
  });
});
