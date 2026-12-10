import { beforeEach, describe, expect, it } from "vitest";
import { patrimoineSchema } from "../backup/backup.schema";
import { useAppStore } from "./appStore";
import { initialState } from "./defaults";

const store = () => useAppStore.getState();
const input = { label: "Voiture", kind: "vehicule" as const, value: { date: "2026-12-01", amount: 8000 } };

beforeEach(() => useAppStore.setState(initialState("2026-12-10")));

describe("addAsset", () => {
  it("adds an asset with its first value", () => {
    const asset = store().addAsset(input);
    expect(asset?.valueHistory).toHaveLength(1);
    expect(store().patrimoine.assets).toEqual([asset]);
    expect(patrimoineSchema.safeParse(store().patrimoine).success).toBe(true);
  });
  it("returns null and changes nothing for an empty label or an invalid value", () => {
    expect(store().addAsset({ ...input, label: " " })).toBeNull();
    expect(store().addAsset({ ...input, value: { date: "bad", amount: 1 } })).toBeNull();
    expect(store().patrimoine.assets).toEqual([]);
  });
});

describe("updateAsset and removeAsset", () => {
  it("updates, ignores an empty label, and removes", () => {
    const asset = store().addAsset(input)!;
    store().updateAsset(asset.id, { label: "Moto", kind: "autre" });
    expect(store().patrimoine.assets[0]).toMatchObject({ label: "Moto", kind: "autre" });
    store().updateAsset(asset.id, { label: "  " });
    expect(store().patrimoine.assets[0].label).toBe("Moto");
    store().removeAsset(asset.id);
    expect(store().patrimoine.assets).toEqual([]);
  });
});

describe("asset values", () => {
  it("upserts by date and returns the saved value", () => {
    const asset = store().addAsset(input)!;
    const added = store().setAssetValue(asset.id, { date: "2026-12-10", amount: 7500 });
    expect(added).toMatchObject({ date: "2026-12-10", amount: 7500 });
    const replaced = store().setAssetValue(asset.id, { date: "2026-12-10", amount: 7400 });
    expect(replaced?.id).toBe(added?.id);
    expect(store().patrimoine.assets[0].valueHistory.map((v) => v.amount)).toEqual([8000, 7400]);
  });
  it("returns null for a missing asset or an invalid value", () => {
    const asset = store().addAsset(input)!;
    expect(store().setAssetValue("nope", { date: "2026-12-10", amount: 1 })).toBeNull();
    expect(store().setAssetValue(asset.id, { date: "2026-12-10", amount: -5 })).toBeNull();
  });
  it("removes a value except the last one", () => {
    const asset = store().addAsset(input)!;
    const added = store().setAssetValue(asset.id, { date: "2026-12-10", amount: 7500 })!;
    expect(store().removeAssetValue(asset.id, added.id)).toBe(true);
    expect(store().removeAssetValue(asset.id, asset.valueHistory[0].id)).toBe(false);
    expect(store().patrimoine.assets[0].valueHistory).toHaveLength(1);
  });
});
