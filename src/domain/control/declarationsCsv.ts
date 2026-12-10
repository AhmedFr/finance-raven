import { toCsv } from "../../lib/csv";
import type { CsvCell } from "../../lib/csv";
import { urssafPeriodLabel } from "../dashboard/periodLabel";
import type { DeclarationRow } from "./control.types";
import { DECLARATIONS_HEADERS } from "./control.constants";

function proofCells(row: DeclarationRow): [string, string] {
  const proof = row.declaration?.proof ?? null;
  if (proof === null) return ["", ""];
  return proof.kind === "file" ? [proof.fileName, proof.sha256] : [proof.text, ""];
}

export function declarationsCsv(rows: DeclarationRow[], creationDate: string): string {
  const lines: CsvCell[][] = [[...DECLARATIONS_HEADERS]];
  for (const row of rows) {
    const d = row.declaration;
    const [proof, sha] = proofCells(row);
    lines.push([
      urssafPeriodLabel(row.period, creationDate), row.period.due, row.calculatedCa, d ? d.declaredCa : null, row.difference,
      d ? d.declaredContributions : null, d ? d.filedOn : "", proof, sha,
    ]);
  }
  return toCsv(lines);
}
