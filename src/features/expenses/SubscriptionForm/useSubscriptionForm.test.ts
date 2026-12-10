import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { draftToValues, initialDraft, useSubscriptionForm } from "./useSubscriptionForm";

const existing: Subscription = {
  id: "s1", label: "Stockage", scope: "perso", categoryId: "loisirs", endDate: null,
  prices: [{ id: "p1", from: "2026-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: null }],
};

describe("initialDraft", () => {
  it("defaults a new subscription to pro, other category, EUR monthly, starting today", () => {
    expect(initialDraft(null, "2026-10-09")).toMatchObject({
      label: "", scope: "pro", categoryId: "autre", currency: "EUR", period: "mensuel", from: "2026-10-09", amount: "",
    });
  });
  it("prefills the editable fields of an existing subscription", () => {
    expect(initialDraft(existing, "2026-10-09")).toMatchObject({ label: "Stockage", scope: "perso", categoryId: "loisirs" });
  });
});

describe("draftToValues", () => {
  const draft = { ...initialDraft(null, "2026-10-09"), label: " Cloud ", amount: "9,99", planLabel: "Base" };
  it("builds the first price for a new subscription", () => {
    expect(draftToValues(draft, true)).toEqual({
      label: "Cloud", scope: "pro", categoryId: "autre",
      price: { from: "2026-10-09", amount: 9.99, currency: "EUR", period: "mensuel", planLabel: "Base" },
    });
  });
  it("requires a name", () => {
    expect(draftToValues({ ...draft, label: " " }, true)).toEqual({ error: "Donne un nom à l'abonnement." });
  });
  it("requires a valid amount and a date when new", () => {
    expect(draftToValues({ ...draft, amount: "" }, true)).toEqual({ error: "Indique un montant valide." });
    expect(draftToValues({ ...draft, from: "" }, true)).toEqual({ error: "Indique la date de début." });
  });
  it("ignores the price fields when editing", () => {
    expect(draftToValues({ ...draft, amount: "" }, false)).toEqual({ label: "Cloud", scope: "pro", categoryId: "autre", price: null });
  });
});

describe("useSubscriptionForm", () => {
  it("sets an error instead of submitting an invalid draft", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useSubscriptionForm({ initial: null, today: "2026-10-09", onSubmit }));
    act(() => result.current.submit({ preventDefault: () => undefined } as never));
    expect(result.current.error).toBe("Donne un nom à l'abonnement.");
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("submits a valid draft", () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useSubscriptionForm({ initial: null, today: "2026-10-09", onSubmit }));
    act(() => { result.current.set("label", "Cloud"); result.current.set("amount", "5"); });
    act(() => result.current.submit({ preventDefault: () => undefined } as never));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ label: "Cloud" }));
  });
});
