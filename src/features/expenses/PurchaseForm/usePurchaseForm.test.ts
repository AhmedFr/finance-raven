import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Purchase } from "../../../domain/expenses/expenses.types";
import { draftToValues, initialDraft, usePurchaseForm } from "./usePurchaseForm";

const base = {
  date: "2026-06-10", label: " Casque ", amount: "1 234,5", currency: "USD" as const,
  scope: "pro" as const, categoryId: "materiel", notes: " garantie 2 ans ",
};

describe("draftToValues", () => {
  it("converts a valid draft", () => {
    expect(draftToValues(base)).toEqual({
      date: "2026-06-10", label: "Casque", amount: 1234.5, currency: "USD", scope: "pro", categoryId: "materiel", notes: "garantie 2 ans",
    });
  });
  it("rejects a missing date", () => {
    expect(draftToValues({ ...base, date: "" })).toEqual({ error: "Indique la date d'achat." });
  });
  it("rejects a missing or negative amount", () => {
    expect(draftToValues({ ...base, amount: "" })).toEqual({ error: "Indique un montant valide." });
    expect(draftToValues({ ...base, amount: "-3" })).toEqual({ error: "Indique un montant valide." });
  });
  it("rejects a blank label", () => {
    expect(draftToValues({ ...base, label: "  " })).toEqual({ error: "Donne un libellé." });
  });
});

describe("initialDraft", () => {
  it("defaults a new purchase to pro, EUR, other category and the given date", () => {
    expect(initialDraft(null, "2026-06-15")).toEqual({
      date: "2026-06-15", label: "", amount: "", currency: "EUR", scope: "pro", categoryId: "autre", notes: "",
    });
  });
  it("prefills from an existing purchase", () => {
    const p: Purchase = { id: "p", date: "2026-01-02", label: "Livre", amount: 12.5, currency: "GBP", scope: "perso", categoryId: "loisirs", notes: "n" };
    expect(initialDraft(p, "2026-06-15")).toEqual({
      date: "2026-01-02", label: "Livre", amount: "12.5", currency: "GBP", scope: "perso", categoryId: "loisirs", notes: "n",
    });
  });
});

describe("usePurchaseForm delete confirmation", () => {
  it("arms on first request, deletes on second, and disarms when a field changes", () => {
    const onDelete = vi.fn();
    const { result } = renderHook(() => usePurchaseForm({ initial: null, defaultDate: "2026-06-10", onSubmit: vi.fn(), onDelete, onCancel: vi.fn() } as never));
    act(() => result.current.requestDelete());
    expect(result.current.armedDelete).toBe(true);
    act(() => result.current.set("label", "Autre"));
    expect(result.current.armedDelete).toBe(false);
    act(() => result.current.requestDelete());
    act(() => result.current.requestDelete());
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});
