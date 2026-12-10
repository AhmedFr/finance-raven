import { describe, expect, it } from "vitest";
import type { Asset } from "./assets.types";
import { ASSET_KINDS, ASSET_KIND_LABELS } from "./assets.constants";
import { defaultPatrimoine } from "./defaultPatrimoine";
import { assetValueAt, latestAssetValue, sortHistory } from "./history";
import { isValidAssetValue, upsertValue } from "./upsertValue";

const asset: Asset = {
  id: "a1",
  label: "Appartement",
  kind: "immobilier",
  valueHistory: [
    { id: "v2", date: "2026-01-01", amount: 185000 },
    { id: "v1", date: "2025-01-01", amount: 180000 },
  ],
};

describe("constants", () => {
  it("keeps the kinds in order with French labels", () => {
    expect(ASSET_KINDS).toEqual(["immobilier", "placement", "vehicule", "autre"]);
    expect(ASSET_KIND_LABELS.vehicule).toBe("Véhicule");
    expect(ASSET_KIND_LABELS.autre).toBe("Autre bien");
  });
});

describe("defaultPatrimoine", () => {
  it("returns a fresh empty object each time", () => {
    const a = defaultPatrimoine();
    expect(a).toEqual({ assets: [] });
    expect(defaultPatrimoine().assets).not.toBe(a.assets);
  });
});

describe("history", () => {
  it("sorts by date ascending without mutating, stable on equal dates", () => {
    const input = [
      { id: "b", date: "2026-02-01", amount: 1 },
      { id: "a", date: "2026-01-01", amount: 1 },
      { id: "c", date: "2026-02-01", amount: 2 },
    ];
    expect(sortHistory(input).map((v) => v.id)).toEqual(["a", "b", "c"]);
    expect(input[0].id).toBe("b");
  });

  it("gives the value at a date, the latest one not after it", () => {
    expect(assetValueAt(asset, "2025-06-01")?.id).toBe("v1");
    expect(assetValueAt(asset, "2026-01-01")?.id).toBe("v2");
    expect(assetValueAt(asset, "2030-01-01")?.id).toBe("v2");
    expect(assetValueAt(asset, "2024-12-31")).toBeNull();
  });

  it("gives the latest value regardless of array order", () => {
    expect(latestAssetValue(asset)?.amount).toBe(185000);
    expect(latestAssetValue({ ...asset, valueHistory: [] })).toBeNull();
  });
});

describe("isValidAssetValue", () => {
  it("accepts ISO dates and non negative finite amounts", () => {
    expect(isValidAssetValue({ date: "2026-12-01", amount: 0 })).toBe(true);
    expect(isValidAssetValue({ date: "2026-12-01", amount: 1200.5 })).toBe(true);
  });

  it("rejects bad dates and amounts", () => {
    expect(isValidAssetValue({ date: "01/12/2026", amount: 1 })).toBe(false);
    expect(isValidAssetValue({ date: "2026-02-30", amount: 1 })).toBe(false);
    expect(isValidAssetValue({ date: "", amount: 1 })).toBe(false);
    expect(isValidAssetValue({ date: "2026-12-01", amount: -1 })).toBe(false);
    expect(isValidAssetValue({ date: "2026-12-01", amount: Number.NaN })).toBe(false);
    expect(isValidAssetValue({ date: "2026-12-01", amount: Number.POSITIVE_INFINITY })).toBe(false);
  });
});

describe("upsertValue", () => {
  it("adds a new dated value with a new id, sorted", () => {
    const next = upsertValue(asset.valueHistory, { date: "2025-06-01", amount: 182000 }, () => "new");
    expect(next.map((v) => v.id)).toEqual(["v1", "new", "v2"]);
    expect(asset.valueHistory).toHaveLength(2);
  });

  it("replaces the amount on the same date and keeps the id", () => {
    let calls = 0;
    const next = upsertValue(asset.valueHistory, { date: "2026-01-01", amount: 190000 }, () => `n${(calls += 1)}`);
    expect(next).toHaveLength(2);
    expect(next[1]).toEqual({ id: "v2", date: "2026-01-01", amount: 190000 });
    expect(calls).toBe(0);
  });
});
