import { beforeEach, describe, expect, it, vi } from "vitest";
import { initialState } from "../../store/defaults";
import { clearStatementsData } from "./clearStatementsData";
import { exportBackupText } from "./exportBackupText";
import { UNAVAILABLE_MESSAGE } from "./local/local.constants";

const state = { exportAll: vi.fn(), replaceAll: vi.fn() };

vi.mock("./resolveRepository", () => ({ resolveRepository: async () => state }));

beforeEach(() => vi.clearAllMocks());

describe("local storage failures", () => {
  it("exports an empty backup only when storage is unavailable", async () => {
    state.exportAll.mockRejectedValue(new Error(UNAVAILABLE_MESSAGE));
    await expect(exportBackupText(initialState("2026-11-01"), new Date())).resolves.toContain("statements");
  });

  it("rethrows any other export error", async () => {
    state.exportAll.mockRejectedValue(new Error("quota"));
    await expect(exportBackupText(initialState("2026-11-01"), new Date())).rejects.toThrow("quota");
  });

  it("clears silently only when storage is unavailable", async () => {
    state.replaceAll.mockRejectedValue(new Error(UNAVAILABLE_MESSAGE));
    await expect(clearStatementsData()).resolves.toBeUndefined();
    state.replaceAll.mockRejectedValue(new Error("blocked"));
    await expect(clearStatementsData()).rejects.toThrow("blocked");
  });
});
