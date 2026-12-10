import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { useCategoryOptions } from "./useCategoryOptions";

const category = (id: string, label: string, archived = false) => ({ id, label, scope: "perso" as const, monthlyTarget: null, archived });

beforeEach(() => {
  const base = initialState("2026-06-15");
  useAppStore.setState({
    ...base,
    budget: { ...base.budget, categories: [category("b", "Bravo"), category("a", "Alpha"), category("z", "Zeta", true)] },
  });
});

describe("useCategoryOptions", () => {
  it("lists active categories sorted by label", () => {
    const { result } = renderHook(() => useCategoryOptions("a"));
    expect(result.current.map((c) => c.id)).toEqual(["a", "b"]);
  });
  it("keeps the current category when it is archived", () => {
    const { result } = renderHook(() => useCategoryOptions("z"));
    expect(result.current.map((c) => c.id)).toEqual(["a", "b", "z"]);
  });
});
