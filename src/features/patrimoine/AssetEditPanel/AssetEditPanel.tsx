import { Button } from "../../../components/Button";
import { useAppStore } from "../../../store/appStore";
import { AssetDetailsForm } from "../AssetDetailsForm";
import { ValueForm } from "../ValueForm";
import { ValueHistory } from "../ValueHistory";
import type { AssetEditPanelProps } from "./AssetEditPanel.types";
import styles from "./AssetEditPanel.module.css";

export function AssetEditPanel({ asset, today, onDeleted, onNotify }: AssetEditPanelProps) {
  const updateAsset = useAppStore((s) => s.updateAsset);
  const removeAsset = useAppStore((s) => s.removeAsset);
  const setAssetValue = useAppStore((s) => s.setAssetValue);
  const removeAssetValue = useAppStore((s) => s.removeAssetValue);
  const remove = () => {
    removeAsset(asset.id);
    onNotify("Bien supprimé");
    onDeleted();
  };
  return (
    <div className={styles.panel}>
      <AssetDetailsForm key={asset.id} asset={asset} onSave={(patch) => {
          updateAsset(asset.id, patch);
          onNotify("Bien mis à jour");
        }} />
      <section className={styles.section} aria-labelledby={`history-${asset.id}`}>
        <h3 id={`history-${asset.id}`} className={styles.heading}>Valeurs enregistrées</h3>
        <ValueHistory values={asset.valueHistory} onRemove={(valueId) => removeAssetValue(asset.id, valueId)} />
      </section>
      <section className={styles.section}>
        <h3 className={styles.heading}>Ajouter une valeur</h3>
        <ValueForm
          today={today}
          onAdd={(input) => {
            const saved = setAssetValue(asset.id, input);
            if (saved) onNotify("Valeur enregistrée");
            return saved !== null;
          }}
        />
      </section>
      <Button variant="danger" onClick={remove}>Supprimer le bien</Button>
    </div>
  );
}
