import type { Asset, AssetInput, AssetPatch, AssetValue, AssetValueInput, PatrimoineData } from "../domain/assets/assets.types";
import { ASSET_KINDS, isValidAssetValue, upsertValue } from "../domain/assets";

type Ids = () => string;

const cleanValue = (input: AssetValueInput): AssetValueInput => ({ date: input.date, amount: Math.round(input.amount * 100) / 100 });

export function withAssetAdded(
  data: PatrimoineData, input: AssetInput, newId: Ids,
): { data: PatrimoineData; asset: Asset | null } {
  const label = input.label.trim();
  if (!label || !isValidAssetValue(input.value)) return { data, asset: null };
  const asset: Asset = {
    id: newId(), label, kind: input.kind, valueHistory: upsertValue([], cleanValue(input.value), newId),
  };
  return { data: { assets: [...data.assets, asset] }, asset };
}

export function withAssetUpdated(data: PatrimoineData, id: string, patch: AssetPatch): PatrimoineData {
  const next: AssetPatch = {};
  if (patch.kind !== undefined && ASSET_KINDS.includes(patch.kind)) next.kind = patch.kind;
  if (patch.label !== undefined) {
    const label = patch.label.trim();
    if (label) next.label = label;
  }
  return { assets: data.assets.map((a) => (a.id === id ? { ...a, ...next } : a)) };
}

export function withAssetRemoved(data: PatrimoineData, id: string): PatrimoineData {
  return { assets: data.assets.filter((a) => a.id !== id) };
}

export function withValueSet(
  data: PatrimoineData, assetId: string, input: AssetValueInput, newId: Ids,
): { data: PatrimoineData; value: AssetValue | null } {
  const asset = data.assets.find((a) => a.id === assetId);
  if (!asset || !isValidAssetValue(input)) return { data, value: null };
  const clean = cleanValue(input);
  const valueHistory = upsertValue(asset.valueHistory, clean, newId);
  const value = valueHistory.find((v) => v.date === clean.date) ?? null;
  return { data: { assets: data.assets.map((a) => (a.id === assetId ? { ...a, valueHistory } : a)) }, value };
}

export function withValueRemoved(
  data: PatrimoineData, assetId: string, valueId: string,
): { data: PatrimoineData; removed: boolean } {
  const asset = data.assets.find((a) => a.id === assetId);
  if (!asset || asset.valueHistory.length <= 1 || !asset.valueHistory.some((v) => v.id === valueId)) {
    return { data, removed: false };
  }
  const valueHistory = asset.valueHistory.filter((v) => v.id !== valueId);
  return { data: { assets: data.assets.map((a) => (a.id === assetId ? { ...a, valueHistory } : a)) }, removed: true };
}
