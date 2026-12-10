import type { CsvDelimiter, TextEncodingId } from "../statements.types";
import { decodeWithEncoding, normalizeHeader, parseCsv, sniffDelimiter } from "../text";
import type { CsvTable } from "./readers.types";

export function tableFromText(text: string, encoding: TextEncodingId, delimiter?: CsvDelimiter): CsvTable {
  const resolved = delimiter ?? sniffDelimiter(text);
  const records = parseCsv(text, resolved);
  const headers = (records[0] ?? []).map((header) => header.trim());
  return { encoding, delimiter: resolved, headers, norm: headers.map(normalizeHeader), records };
}

export function loadTable(bytes: Uint8Array, encoding?: TextEncodingId, delimiter?: CsvDelimiter): CsvTable {
  const decoded = decodeWithEncoding(bytes, encoding);
  return tableFromText(decoded.text, decoded.encoding, delimiter);
}
