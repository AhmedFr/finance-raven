import type { AssetKind } from "./assets.types";

export const ASSET_KINDS: AssetKind[] = ["immobilier", "placement", "vehicule", "autre"];

export const ASSET_KIND_LABELS: Record<AssetKind, string> = {
  immobilier: "Immobilier",
  placement: "Placement",
  vehicule: "Véhicule",
  autre: "Autre bien",
};
