import { useState } from "react";
import { Button } from "../../../components/Button";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { PageIntro } from "../../guide/PageIntro";
import { Toast } from "../../../components/Toast";
import { useToday } from "../../../hooks/useToday";
import { useAppStore } from "../../../store/appStore";
import { AssetCard } from "../AssetCard";
import { AssetSheet, type AssetSheetTarget } from "../AssetSheet";
import { PatrimoineNav } from "../PatrimoineNav";
import styles from "./AssetsScreen.module.css";

export function AssetsScreen() {
  const assets = useAppStore((s) => s.patrimoine.assets);
  const today = useToday();
  const [target, setTarget] = useState<AssetSheetTarget>(null);
  const [toast, setToast] = useState<string | null>(null);
  return (
    <div className={styles.screen}>
      <div className={styles.head}>
        <ScreenHeader eyebrow="Patrimoine" title="Biens" intro={<PageIntro id="biens" />} />
        <PatrimoineNav />
      </div>
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => setTarget("new")}>Ajouter un bien</Button>
      </div>
      {assets.length === 0 ? (
        <p className={styles.empty}>Aucun bien enregistré.</p>
      ) : (
        <ul className={styles.list}>
          {assets.map((a) => <li key={a.id}><AssetCard asset={a} onOpen={setTarget} /></li>)}
        </ul>
      )}
      <AssetSheet target={target} today={today} onClose={() => setTarget(null)} onNotify={setToast} />
      {toast && <Toast message={toast} onClose={() => setToast(null)} />}
    </div>
  );
}
