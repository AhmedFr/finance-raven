import { beforeEach, describe, expect, it } from "vitest";
import { defaultGuide } from "../domain/guide";
import { useAppStore } from "./appStore";
import { STORAGE_KEY } from "./appStore.constants";
import { initialState } from "./defaults";
import { migrateState } from "./migrate";

const store = () => useAppStore.getState();

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState(initialState("2026-12-10"));
});

describe("guide actions", () => {
  it("skips and restores a step without duplicates", () => {
    store().skipGuideStep("budget");
    store().skipGuideStep("budget");
    expect(store().guide.skippedSteps).toEqual(["budget"]);
    store().restoreGuideStep("budget");
    store().restoreGuideStep("budget");
    expect(store().guide.skippedSteps).toEqual([]);
  });

  it("hides and shows the checklist", () => {
    store().hideChecklist();
    expect(store().guide.checklistHidden).toBe(true);
    store().showChecklist();
    expect(store().guide.checklistHidden).toBe(false);
  });

  it("sets the tour status", () => {
    store().setTourStatus("later");
    expect(store().guide.tour).toBe("later");
    store().setTourStatus("done");
    expect(store().guide.tour).toBe("done");
  });

  it("hides an intro once and shows them all again", () => {
    store().hideIntro("accueil");
    store().hideIntro("accueil");
    store().hideIntro("budget");
    expect(store().guide.hiddenIntros).toEqual(["accueil", "budget"]);
    store().showAllIntros();
    expect(store().guide.hiddenIntros).toEqual([]);
  });

  it("never touches the journal", () => {
    store().skipGuideStep("start");
    store().hideChecklist();
    store().setTourStatus("done");
    store().hideIntro("accueil");
    expect(store().control.journal.events).toEqual([]);
  });

  it("persists the guide", () => {
    store().skipGuideStep("caisses");
    store().hideIntro("accueil");
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(saved.state.guide).toMatchObject({ skippedSteps: ["caisses"], hiddenIntros: ["accueil"] });
    expect(saved.version).toBe(8);
  });

  it("is kept by loadDemo and completeOnboarding and reset by resetAll", () => {
    store().skipGuideStep("budget");
    store().setTourStatus("done");
    const kept = store().guide;
    store().loadDemo("2026-12-10");
    expect(store().guide).toEqual(kept);
    store().completeOnboarding(store().profile, []);
    expect(store().guide).toEqual(kept);
    store().resetAll();
    expect(store().guide).toEqual(defaultGuide());
  });

  it("adds the default guide when migrating a version 7 state", () => {
    const { guide: _g, ...v7 } = initialState("2026-12-10");
    const migrated = migrateState({ ...v7, onboarded: true }, 7);
    expect(migrated.guide).toEqual(defaultGuide());
    expect(migrated.guide.tour).toBe("unseen");
    expect(migrated.onboarded).toBe(true);
  });
});
