import type { StoreApi } from "zustand";
import { newId } from "../lib/newId";
import type { AppActions, AppStore } from "./appStore.types";
import { withAssetAdded, withAssetRemoved, withAssetUpdated, withValueRemoved, withValueSet } from "./patrimoineOps";

type Set = StoreApi<AppStore>["setState"];
type PatrimoineKeys = "addAsset" | "updateAsset" | "removeAsset" | "setAssetValue" | "removeAssetValue";

export function createPatrimoineActions(set: Set): Pick<AppActions, PatrimoineKeys> {
  const patch = (fn: (p: AppStore["patrimoine"]) => AppStore["patrimoine"]) =>
    set((s) => ({ patrimoine: fn(s.patrimoine) }));
  return {
    addAsset: (input) => {
      let created: ReturnType<typeof withAssetAdded>["asset"] = null;
      patch((p) => {
        const result = withAssetAdded(p, input, newId);
        created = result.asset;
        return result.data;
      });
      return created;
    },
    updateAsset: (id, change) => patch((p) => withAssetUpdated(p, id, change)),
    removeAsset: (id) => patch((p) => withAssetRemoved(p, id)),
    setAssetValue: (assetId, input) => {
      let saved: ReturnType<typeof withValueSet>["value"] = null;
      patch((p) => {
        const result = withValueSet(p, assetId, input, newId);
        saved = result.value;
        return result.data;
      });
      return saved;
    },
    removeAssetValue: (assetId, valueId) => {
      let removed = false;
      patch((p) => {
        const result = withValueRemoved(p, assetId, valueId);
        removed = result.removed;
        return result.data;
      });
      return removed;
    },
  };
}
