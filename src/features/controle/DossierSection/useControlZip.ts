import { useState } from "react";
import { saveZip } from "../../bascule/dossier/saveZip";
import { useDossierData } from "../../bascule/dossier/DossierSection/useDossierData";
import { buildControlZip, controlZipFilename } from "../dossier";
import { ZIP_EXPORT_ERROR } from "./DossierSection.constants";
import type { DossierSectionProps } from "./DossierSection.types";

export function useControlZip({ control }: DossierSectionProps) {
  const { csvInput } = useDossierData();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const download = async () => {
    setBusy(true);
    setError(null);
    try {
      await saveZip(controlZipFilename(control.today), buildControlZip(csvInput, control));
    } catch {
      setError(ZIP_EXPORT_ERROR);
    } finally {
      setBusy(false);
    }
  };
  return { download, busy, error };
}
