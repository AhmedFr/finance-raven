import { beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "./appStore.constants";
import { useAppStore } from "./appStore";
import { defaultBascule } from "./defaults";
import { migrateState } from "./migrate";
import { PERSISTED_V1 } from "./persistedV1.fixture";

describe("migrateState", () => {
  it("keeps every v1 field identical and adds default bascule", () => {
    const migrated = migrateState(structuredClone(PERSISTED_V1), 1);
    const { bascule, ...rest } = migrated;
    expect(rest).toEqual(PERSISTED_V1);
    expect(bascule).toEqual(defaultBascule());
  });

  it("handles version 0 and empty payloads", () => {
    expect(migrateState({}, 0).bascule).toEqual(defaultBascule());
    expect(migrateState(null, 0).bascule).toEqual(defaultBascule());
  });

  it("deep-fills a partial v2 bascule", () => {
    const s = migrateState({ bascule: { goals: "Objectif", accountantMeetingDate: "2027-03-20", charges: "oops" } }, 2);
    expect(s.bascule.goals).toBe("Objectif");
    expect(s.bascule.accountantMeetingDate).toBe("2027-03-20");
    expect(s.bascule.charges).toEqual([]);
    expect(s.bascule.questions).toHaveLength(6);
  });

  it("keeps a complete v2 bascule untouched", () => {
    const bascule = { ...defaultBascule(), goals: "x", questions: [] };
    expect(migrateState({ bascule }, 2).bascule).toEqual(bascule);
  });
});

describe("rehydration from a v1 payload", () => {
  beforeEach(() => localStorage.clear());

  it("migrates the persisted v1 state through zustand", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: PERSISTED_V1, version: 1 }));
    await useAppStore.persist.rehydrate();
    const s = useAppStore.getState();
    expect(s.entries).toEqual(PERSISTED_V1.entries);
    expect(s.profile).toEqual(PERSISTED_V1.profile);
    expect(s.paid).toEqual(PERSISTED_V1.paid);
    expect(s.bascule).toEqual(defaultBascule());
  });

  it("deep-fills a partial v2 bascule on rehydrate", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { bascule: { activities: [] } }, version: 2 }));
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().bascule.charges).toEqual([]);
    expect(useAppStore.getState().bascule.questions).toHaveLength(6);
  });
});
