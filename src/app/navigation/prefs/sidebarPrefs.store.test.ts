import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_SIDEBAR_PREFS, SIDEBAR_PREFS_KEY } from "./sidebarPrefs.constants";
import { useSidebarPrefs } from "./sidebarPrefs.store";

beforeEach(() => {
  window.localStorage.clear();
  useSidebarPrefs.setState(DEFAULT_SIDEBAR_PREFS);
});

describe("useSidebarPrefs", () => {
  it("starts from the defaults", () => {
    expect(useSidebarPrefs.getState()).toMatchObject(DEFAULT_SIDEBAR_PREFS);
  });
  it("toggles the collapsed state", () => {
    useSidebarPrefs.getState().toggleCollapsed();
    expect(useSidebarPrefs.getState().collapsed).toBe(true);
    useSidebarPrefs.getState().setCollapsed(false);
    expect(useSidebarPrefs.getState().collapsed).toBe(false);
  });
  it("toggles groups and items in and out of their lists", () => {
    const { toggleGroup, toggleItem } = useSidebarPrefs.getState();
    toggleGroup("pro");
    toggleItem("bascule");
    expect(useSidebarPrefs.getState().closedGroups).toEqual(["pro"]);
    expect(useSidebarPrefs.getState().openItems).toEqual(["bascule"]);
    toggleGroup("pro");
    toggleItem("bascule");
    expect(useSidebarPrefs.getState().closedGroups).toEqual([]);
    expect(useSidebarPrefs.getState().openItems).toEqual([]);
  });
  it("writes under its key and rehydrates after a reset", async () => {
    useSidebarPrefs.getState().setCollapsed(true);
    useSidebarPrefs.getState().toggleGroup("perso");
    const stored = window.localStorage.getItem(SIDEBAR_PREFS_KEY)!;
    const raw = JSON.parse(stored);
    expect(raw.state).toMatchObject({ collapsed: true, closedGroups: ["perso"], openItems: [] });
    expect(raw.state.toggleGroup).toBeUndefined();
    useSidebarPrefs.setState(DEFAULT_SIDEBAR_PREFS);
    window.localStorage.setItem(SIDEBAR_PREFS_KEY, stored);
    await useSidebarPrefs.persist.rehydrate();
    expect(useSidebarPrefs.getState()).toMatchObject({ collapsed: true, closedGroups: ["perso"] });
  });
  it("falls back to the defaults on invalid stored data", async () => {
    window.localStorage.setItem(SIDEBAR_PREFS_KEY, "{not json");
    await useSidebarPrefs.persist.rehydrate();
    expect(useSidebarPrefs.getState()).toMatchObject(DEFAULT_SIDEBAR_PREFS);
    window.localStorage.setItem(SIDEBAR_PREFS_KEY, JSON.stringify({ state: { collapsed: "yes", closedGroups: 4, openItems: ["a", 2] }, version: 0 }));
    await useSidebarPrefs.persist.rehydrate();
    expect(useSidebarPrefs.getState()).toMatchObject({ collapsed: false, closedGroups: [], openItems: ["a"] });
  });
});
