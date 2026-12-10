import type { CsvDelimiter, TextEncodingId } from "../statements.types";
import { loadTable } from "./loadTable";

export const SAMPLE_SIZE = 5;

export interface CsvSniff {
  encoding: TextEncodingId;
  delimiter: CsvDelimiter;
  headers: string[];
  sample: string[][];
}

export function sniffCsv(bytes: Uint8Array, encoding?: TextEncodingId, delimiter?: CsvDelimiter): CsvSniff {
  const table = loadTable(bytes, encoding, delimiter);
  return {
    encoding: table.encoding,
    delimiter: table.delimiter,
    headers: table.headers,
    sample: table.records.slice(1, 1 + SAMPLE_SIZE),
  };
}
