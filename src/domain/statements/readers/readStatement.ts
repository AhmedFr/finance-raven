import { decodeWithEncoding, isOfx } from "../text";
import type { ColumnMapping, ReadFailure, ReadInput, ReadResult } from "../statements.types";
import { CSV_READERS } from "./csvReaders";
import { readWithMapping } from "./csvMapping";
import { finalize } from "./finalize";
import { findMapping, missingColumns } from "./findMapping";
import { SAMPLE_SIZE } from "./sniffCsv";
import { readOfx } from "./ofxReader";
import { loadTable, tableFromText } from "./loadTable";
import type { CsvTable } from "./readers.types";

function contextOf(table: CsvTable) {
  return { headers: table.headers, sample: table.records.slice(1, 1 + SAMPLE_SIZE) };
}

function readMapped(table: CsvTable, mapping: ColumnMapping): ReadResult {
  const missing = missingColumns(table.headers, mapping);
  if (missing.length > 0) {
    const failure: ReadFailure = {
      ok: false,
      reason: "invalid_mapping",
      message: `Colonnes introuvables : ${missing.join(", ")}.`,
      ...contextOf(table),
    };
    return failure;
  }
  return finalize("csv-mapping", mapping.bank, readWithMapping(table, mapping), contextOf(table));
}

export function readStatement(input: ReadInput, savedMappings: ColumnMapping[]): ReadResult {
  if (input.mapping) {
    return readMapped(loadTable(input.bytes, input.mapping.encoding, input.mapping.delimiter), input.mapping);
  }
  const decoded = decodeWithEncoding(input.bytes);
  if (isOfx(decoded.text)) {
    const ofx = readOfx(decoded.text);
    if (!ofx) {
      return { ok: false, reason: "unreadable", message: "Fichier OFX illisible.", headers: [], sample: [] };
    }
    return finalize(ofx.readerId, ofx.bank, ofx.draft);
  }
  const table = tableFromText(decoded.text, decoded.encoding);
  if (table.records.length === 0) {
    return { ok: false, reason: "empty", message: "Le fichier est vide.", headers: [], sample: [] };
  }
  const reader = CSV_READERS.find((candidate) => candidate.matches(table.norm, table));
  if (reader) return finalize(reader.id, reader.bank, reader.read(table), contextOf(table));
  const mapping = findMapping(table.headers, savedMappings);
  if (mapping) {
    const mapped = loadTable(input.bytes, mapping.encoding, mapping.delimiter);
    return readMapped(mapped, mapping);
  }
  return {
    ok: false,
    reason: "unknown_format",
    message: "Format de relevé inconnu.",
    ...contextOf(table),
  };
}
