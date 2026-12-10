import { describe, expect, it } from "vitest";
import { STORE_VERSION } from "../../store/appStore.constants";
import type { AppState } from "../../store/appStore.types";
import { buildDemoData } from "../../store/demo";
import { initialState } from "../../store/defaults";
import { importedState } from "../../store/importedState";
import { appStateSchema, instanceInfoSchema, putStateRequestSchema } from "./contract";

describe("instance API contract", () => {
  it("accepts the persisted app state of the demo, unchanged", () => {
    const state: AppState = importedState(buildDemoData("2026-12-10"), initialState("2026-12-10"));
    expect(appStateSchema.parse(state)).toEqual(state);
    expect(putStateRequestSchema.safeParse({ baseRevision: 0, schemaVersion: STORE_VERSION, data: state }).success).toBe(true);
  });

  it("rejects an HTML fallback page as instance info", () => {
    expect(instanceInfoSchema.safeParse("<!doctype html>").success).toBe(false);
  });
});
