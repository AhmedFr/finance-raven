import type { Currency } from "../../../../domain/model.types";
import type { ColumnMapping, CsvDelimiter, DateFormat, DecimalSeparator, TextEncodingId } from "../../../../domain/statements/statements.types";

export interface MappingDraft {
  bank: string;
  delimiter: CsvDelimiter;
  encoding: TextEncodingId;
  decimal: DecimalSeparator;
  dateFormat: DateFormat;
  date: string;
  amount: string;
  debit: string;
  credit: string;
  label: string;
  counterparty: string;
  balance: string;
  currency: Currency;
}

export interface ColumnMappingFormProps {
  bytes: Uint8Array;
  message: string | null;
  onSubmit: (mapping: ColumnMapping) => void;
  onCancel: () => void;
}
