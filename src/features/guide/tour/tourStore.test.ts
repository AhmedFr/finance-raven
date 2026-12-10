import { beforeEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { useTourStore } from "./tourStore";

beforeEach(() => {
  useAppStore.setState({ ...initialState("2026-10-09"), onboarded: true });
  useTourStore.setState({ active: false, index: 0 });
});

describe("useTourStore", () => {
  it("starts on the first step and marks the tour as done", () => {
    useTourStore.getState().start();
    expect(useTourStore.getState()).toMatchObject({ active: true, index: 0 });
    expect(useAppStore.getState().guide.tour).toBe("done");
  });

  it("moves forward and backward without going below zero", () => {
    const { start, next, prev } = useTourStore.getState();
    start();
    next();
    next();
    expect(useTourStore.getState().index).toBe(2);
    prev();
    prev();
    prev();
    expect(useTourStore.getState().index).toBe(0);
  });

  it("stops and resets the index", () => {
    const { start, next, stop } = useTourStore.getState();
    start();
    next();
    stop();
    expect(useTourStore.getState()).toMatchObject({ active: false, index: 0 });
  });
});
