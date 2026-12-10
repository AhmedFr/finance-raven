import type { CsvDelimiter, DateFormat, DecimalSeparator, TextEncodingId } from "../../../../domain/statements/statements.types";

export const DELIMITERS: { value: CsvDelimiter; label: string }[] = [
  { value: ";", label: "Point-virgule (;)" },
  { value: ",", label: "Virgule (,)" },
  { value: "\t", label: "Tabulation" },
];
export const ENCODINGS: { value: TextEncodingId; label: string }[] = [
  { value: "utf-8", label: "UTF-8" },
  { value: "windows-1252", label: "Windows-1252" },
];
export const DECIMALS: { value: DecimalSeparator; label: string }[] = [
  { value: ",", label: "Virgule (12,50)" },
  { value: ".", label: "Point (12.50)" },
];
export const DATE_FORMATS: DateFormat[] = ["DD/MM/YYYY", "DD-MM-YYYY", "DD.MM.YYYY", "YYYY-MM-DD", "MM/DD/YYYY"];

export const COLUMN_GUESSES = {
  date: /^date|^jour/i,
  amount: /^(montant|amount)/i,
  debit: /^(d[eé]bit|sortie)/i,
  credit: /^(cr[eé]dit|entr[eé]e)/i,
  label: /(libell|op[eé]ration|description|label)/i,
  counterparty: /(contrepartie|b[eé]n[eé]ficiaire|tiers|payee|payer)/i,
  balance: /(solde|balance)/i,
} as const;
