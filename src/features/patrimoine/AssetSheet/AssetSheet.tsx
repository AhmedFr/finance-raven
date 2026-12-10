import { Drawer } from "../../../components/Drawer";
import { useAppStore } from "../../../store/appStore";
import { AssetCreateForm } from "../AssetCreateForm";
import { AssetEditPanel } from "../AssetEditPanel";
import type { AssetSheetProps } from "./AssetSheet.types";

export function AssetSheet({ target, today, onClose, onNotify }: AssetSheetProps) {
  const assets = useAppStore((s) => s.patrimoine.assets);
  const addAsset = useAppStore((s) => s.addAsset);
  const asset = target && target !== "new" ? assets.find((a) => a.id === target) ?? null : null;
  const create = (input: Parameters<typeof addAsset>[0]) => {
    const created = addAsset(input);
    if (!created) return false;
    onNotify("Bien ajouté");
    onClose();
    return true;
  };
  return (
    <Drawer open={target !== null && (target === "new" || asset !== null)} title="Bien" onClose={onClose}>
      {target === "new" && <AssetCreateForm today={today} onSubmit={create} onCancel={onClose} />}
      {asset && <AssetEditPanel asset={asset} today={today} onDeleted={onClose} onNotify={onNotify} />}
    </Drawer>
  );
}
