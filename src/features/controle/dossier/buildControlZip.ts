import { buildDossierCsvs } from "../../../domain/dossier/buildDossierCsvs";
import type { DossierCsvInput } from "../../../domain/dossier/dossier.types";
import { createZip } from "../../../lib/zip";
import { buildControlCsvs } from "./controlCsvs";
import type { ControlCsvInput } from "./controlCsvs.types";

export const controlZipFilename = (today: string) => `dossier-controle-${today}.zip`;

export function buildControlZip(dossier: DossierCsvInput, control: ControlCsvInput): Uint8Array {
  const files = [...buildDossierCsvs(dossier), ...buildControlCsvs(control)];
  return createZip(files.map((c) => ({ name: c.filename, data: c.content })));
}
