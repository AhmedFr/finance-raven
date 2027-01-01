import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { StatusEngine } from "../../../domain/statuses/statuses.types";
import { useStatusEngine } from "./useStatusEngine";

const engine: StatusEngine = { id: "native", simulate: () => [], simulateOption: vi.fn(), bestSplit: vi.fn(), rules: () => [] };
const loader = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("../../../domain/statuses/loadStatusEngine", () => ({ loadStatusEngine: loader.load }));

describe("useStatusEngine", () => {
  it("is null while loading then returns the engine", async () => {
    loader.load.mockResolvedValue(engine);
    const { result } = renderHook(() => useStatusEngine());
    expect(result.current).toBeNull();
    await waitFor(() => expect(result.current).toBe(engine));
  });
  it("stays null when loading fails", async () => {
    loader.load.mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useStatusEngine());
    await waitFor(() => expect(loader.load).toHaveBeenCalled());
    expect(result.current).toBeNull();
  });
});
