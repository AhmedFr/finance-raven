import type { Asset, AssetValue } from "./assets.types";

export function sortHistory(values: AssetValue[]): AssetValue[] {
  return [...values].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

export function assetValueAt(asset: Asset, date: string): AssetValue | null {
  let best: AssetValue | null = null;
  for (const v of asset.valueHistory) {
    if (v.date <= date && (best === null || v.date >= best.date)) best = v;
  }
  return best;
}

export function latestAssetValue(asset: Asset): AssetValue | null {
  let best: AssetValue | null = null;
  for (const v of asset.valueHistory) {
    if (best === null || v.date >= best.date) best = v;
  }
  return best;
}

export function normalizeHistory(values: AssetValue[]): AssetValue[] {
  const byDate = new Map<string, AssetValue>();
  for (const v of values) byDate.set(v.date, v);
  return sortHistory([...byDate.values()]);
}
