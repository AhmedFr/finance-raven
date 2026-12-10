import type { Asset } from "../assets/assets.types";
import { assetValueAt } from "../assets/history";
import { fromCents, toCents } from "../caisses/cents";
import type { AssetLine } from "./networth.types";

export function assetLines(assets: Asset[], asOf: string): AssetLine[] {
  return assets.map((asset) => {
    const value = assetValueAt(asset, asOf);
    return { assetId: asset.id, label: asset.label, kind: asset.kind, amount: value ? value.amount : 0, date: value ? value.date : null };
  });
}

export function assetsTotal(lines: Array<{ amount: number }>): number {
  return fromCents(lines.reduce((sum, l) => sum + toCents(l.amount), 0));
}
