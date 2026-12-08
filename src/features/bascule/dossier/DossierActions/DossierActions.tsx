import { FileDown, Printer } from "lucide-react";
import { Button } from "../../../../components/Button";
import type { DossierActionsProps } from "./DossierActions.types";
import styles from "./DossierActions.module.css";

export function DossierActions({ onPrint, onDownloadZip, busy = false }: DossierActionsProps) {
  return (
    <div className={styles.actions} data-print-hide>
      <Button variant="primary" onClick={onPrint}>
        <Printer size={18} aria-hidden="true" />
        Imprimer ou enregistrer en PDF
      </Button>
      <Button variant="secondary" onClick={onDownloadZip} disabled={busy}>
        <FileDown size={18} aria-hidden="true" />
        Télécharger les CSV (zip)
      </Button>
    </div>
  );
}
