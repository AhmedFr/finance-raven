import { useState } from "react";
import { saveZip } from "../../bascule/dossier/saveZip";
import { useDossierData } from "../../bascule/dossier/DossierSection/useDossierData";
import { buildControlZip, controlZipFilename } from "../dossier";
import type { DossierSectionProps } from "./DossierSection.types";

export function useControlZip({ control }: DossierSectionProps) {
  const { csvInput } = useDossierData();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    setBusy(true);
    try {
      await saveZip(controlZipFilename(control.today), buildControlZip(csvInput, control));
    } finally {
      setBusy(false);
    }
  };
  return { download, busy };
}
