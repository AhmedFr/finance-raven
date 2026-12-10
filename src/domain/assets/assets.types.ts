export type AssetKind = "immobilier" | "placement" | "vehicule" | "autre";

export interface AssetValue {
  id: string;
  date: string;
  amount: number;
}

export interface Asset {
  id: string;
  label: string;
  kind: AssetKind;
  valueHistory: AssetValue[];
}

export interface PatrimoineData {
  assets: Asset[];
}

export interface AssetValueInput {
  date: string;
  amount: number;
}

export interface AssetInput {
  label: string;
  kind: AssetKind;
  value: AssetValueInput;
}

export type AssetPatch = Partial<Pick<Asset, "label" | "kind">>;
