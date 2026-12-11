import type { Currency } from "../../model.types";
import type {
  CsvDelimiter,
  EndBalance,
  ParsedRow,
  ReaderId,
  TextEncodingId,
} from "../statements.types";

export interface CsvTable {
  encoding: TextEncodingId;
  delimiter: CsvDelimiter;
  headers: string[];
  norm: string[];
  records: string[][];
}

export type RecordOutcome =
  | { kind: "row"; row: ParsedRow }
  | { kind: "unreadable" }
  | { kind: "unsupported"; code: string }
  | { kind: "ignored" };

export interface RowsDraft {
  rows: ParsedRow[];
  warnings: string[];
  unsupported: number;
  periodStart: string | null;
  periodEnd: string | null;
  endBalances: Partial<Record<Currency, EndBalance>> | null;
}

export interface CsvReader {
  id: ReaderId;
  bank: string;
  matches: (norm: string[], table?: CsvTable) => boolean;
  read: (table: CsvTable) => RowsDraft;
}
