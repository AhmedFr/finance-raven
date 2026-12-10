import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  useDeadlines: vi.fn(),
  useControlData: vi.fn(),
  usePendingRows: vi.fn(),
  useBudgetView: vi.fn(),
  filterQueueItems: vi.fn(),
}));

vi.mock("../../../features/echeances/useDeadlines", () => ({ useDeadlines: mocks.useDeadlines }));
vi.mock("../../../features/controle/useControlData", () => ({ useControlData: mocks.useControlData }));
vi.mock("../../../features/caisses/model/usePendingRows", () => ({ usePendingRows: mocks.usePendingRows }));
vi.mock("../../../data/budget", () => ({ useBudgetView: mocks.useBudgetView }));
vi.mock("../../../features/budget/month/UncategorizedQueue/filterQueueItems", () => ({ filterQueueItems: mocks.filterQueueItems }));

import { useNavBadges } from "./useNavBadges";

beforeEach(() => {
  mocks.useDeadlines.mockReturnValue({ deadlines: [{ overdue: true }, { overdue: false }, { overdue: true }] });
  mocks.useControlData.mockReturnValue({ points: [{ status: "todo" }, { status: "done" }, { status: "todo" }, { status: "todo" }] });
  mocks.usePendingRows.mockReturnValue([{}, {}]);
  mocks.useBudgetView.mockReturnValue({ budget: { uncategorized: ["raw"] } });
  mocks.filterQueueItems.mockReturnValue([1, 2, 3, 4, 5]);
});

describe("useNavBadges", () => {
  it("maps each source to its badge", () => {
    const { result } = renderHook(() => useNavBadges());
    expect(result.current).toEqual({ deadlinesOverdue: 2, controlTodo: 3, toDistribute: 2, toClassify: 5 });
  });
  it("filters the budget queue without the done items", () => {
    renderHook(() => useNavBadges());
    expect(mocks.filterQueueItems).toHaveBeenCalledWith(["raw"], false);
  });
});
