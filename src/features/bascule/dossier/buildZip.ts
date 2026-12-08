import { buildDossierCsvs } from "../../../domain/dossier/buildDossierCsvs";
import type { DossierCsvInput } from "../../../domain/dossier/dossier.types";
import { createZip } from "../../../lib/zip";

export const zipFilename = (today: string) => `dossier-comptable-${today}.zip`;

export function buildDossierZip(input: DossierCsvInput): Uint8Array {
  return createZip(buildDossierCsvs(input).map((c) => ({ name: c.filename, data: c.content })));
}
