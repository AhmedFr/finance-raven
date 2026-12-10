import { FileArchive } from "lucide-react";
import { Button } from "../../../components/Button";
import type { DossierSectionProps } from "./DossierSection.types";
import { useControlZip } from "./useControlZip";
import styles from "./DossierSection.module.css";

export function DossierSection(props: DossierSectionProps) {
  const { download, busy, error } = useControlZip(props);
  return (
    <div className={styles.block} id="dossier">
      <h2 className={styles.title}>Dossier de contrôle</h2>
      <p className={styles.line}>Un zip avec les CSV du dossier comptable, le livre des recettes, les rapprochements, les déclarations et le journal.</p>
      <div>
        <Button variant="secondary" onClick={() => void download()} disabled={busy}>
          <FileArchive size={18} aria-hidden="true" />
          Télécharger le dossier zip
        </Button>
      </div>
      {error && <p role="alert" className={styles.error}>{error}</p>}
    </div>
  );
}
