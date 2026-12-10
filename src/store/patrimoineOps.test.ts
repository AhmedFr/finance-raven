import { describe, expect, it } from "vitest";
import type { AssetPatch, PatrimoineData } from "../domain/assets/assets.types";
import { defaultPatrimoine } from "../domain/assets";
import { withAssetAdded, withAssetRemoved, withAssetUpdated, withValueRemoved, withValueSet } from "./patrimoineOps";

const counter = () => {
  let n = 0;
  return () => `id${++n}`;
};
const input = { label: "  Voiture ", kind: "vehicule" as const, value: { date: "2026-12-01", amount: 8000 } };
const seeded = (): PatrimoineData => withAssetAdded(defaultPatrimoine(), input, counter()).data;

describe("withAssetAdded", () => {
  it("trims the label and creates the first value", () => {
    const { data, asset } = withAssetAdded(defaultPatrimoine(), input, counter());
    expect(asset).toEqual({ id: "id1", label: "Voiture", kind: "vehicule", valueHistory: [{ id: "id2", date: "2026-12-01", amount: 8000 }] });
    expect(data.assets).toEqual([asset]);
  });
  it("refuses an empty label or an invalid value", () => {
    const base = defaultPatrimoine();
    expect(withAssetAdded(base, { ...input, label: "  " }, counter())).toEqual({ data: base, asset: null });
    expect(withAssetAdded(base, { ...input, value: { date: "x", amount: 1 } }, counter()).asset).toBeNull();
    expect(withAssetAdded(base, { ...input, value: { date: "2026-12-01", amount: -1 } }, counter()).asset).toBeNull();
  });
});

describe("withAssetUpdated and withAssetRemoved", () => {
  it("updates label and kind, ignoring an empty label", () => {
    const data = seeded();
    expect(withAssetUpdated(data, "id1", { label: " Moto ", kind: "autre" }).assets[0]).toMatchObject({ label: "Moto", kind: "autre" });
    expect(withAssetUpdated(data, "id1", { label: " " }).assets[0].label).toBe("Voiture");
  });
  it("ignores an unknown kind at runtime", () => {
    const patch = { kind: "or" } as unknown as AssetPatch;
    expect(withAssetUpdated(seeded(), "id1", patch).assets[0].kind).toBe("vehicule");
  });
  it("removes an asset", () => {
    expect(withAssetRemoved(seeded(), "id1").assets).toEqual([]);
  });
});

describe("withValueSet", () => {
  it("adds a value and keeps the history sorted", () => {
    const { data, value } = withValueSet(seeded(), "id1", { date: "2026-11-01", amount: 8200 }, counter());
    expect(value?.amount).toBe(8200);
    expect(data.assets[0].valueHistory.map((v) => v.date)).toEqual(["2026-11-01", "2026-12-01"]);
  });
  it("replaces the amount of the same date and keeps its id", () => {
    const { data, value } = withValueSet(seeded(), "id1", { date: "2026-12-01", amount: 7500 }, counter());
    expect(value).toEqual({ id: "id2", date: "2026-12-01", amount: 7500 });
    expect(data.assets[0].valueHistory).toHaveLength(1);
  });
  it("returns null for an unknown asset or an invalid value", () => {
    expect(withValueSet(seeded(), "nope", { date: "2026-12-02", amount: 1 }, counter()).value).toBeNull();
    expect(withValueSet(seeded(), "id1", { date: "2026-12-02", amount: Number.NaN }, counter()).value).toBeNull();
  });
});

describe("withValueRemoved", () => {
  it("removes a value but never the last one", () => {
    const two = withValueSet(seeded(), "id1", { date: "2026-11-01", amount: 8200 }, counter()).data;
    const first = two.assets[0].valueHistory[0].id;
    const removed = withValueRemoved(two, "id1", first);
    expect(removed.removed).toBe(true);
    expect(removed.data.assets[0].valueHistory).toHaveLength(1);
    const last = removed.data.assets[0].valueHistory[0].id;
    expect(withValueRemoved(removed.data, "id1", last)).toEqual({ data: removed.data, removed: false });
  });
  it("returns false for unknown ids", () => {
    expect(withValueRemoved(seeded(), "nope", "x").removed).toBe(false);
    expect(withValueRemoved(seeded(), "id1", "nope").removed).toBe(false);
  });
});
