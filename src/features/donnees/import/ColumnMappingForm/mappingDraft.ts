import type { ColumnMapping, DateFormat } from "../../../../domain/statements/statements.types";
import { COLUMN_GUESSES } from "./ColumnMappingForm.constants";
import type { MappingDraft } from "./ColumnMappingForm.types";

type GuessedColumn = keyof typeof COLUMN_GUESSES;

export function guessColumn(headers: string[], key: GuessedColumn): string {
  return headers.find((h) => COLUMN_GUESSES[key].test(h.trim())) ?? "";
}

export function guessDecimal(sample: string[][]): "," | "." {
  const commas = sample.flat().filter((c) => /^-?\d+,\d{1,2}$/.test(c.trim())).length;
  const dots = sample.flat().filter((c) => /^-?\d+\.\d{1,2}$/.test(c.trim())).length;
  return commas > dots ? "," : ".";
}

export function guessDateFormat(headers: string[], sample: string[][], dateColumn: string): DateFormat {
  const index = headers.indexOf(dateColumn);
  const cell = (index >= 0 ? sample.map((r) => r[index]).find((c) => c && c.trim() !== "") : "")?.trim() ?? "";
  if (/^\d{4}-\d{2}-\d{2}/.test(cell)) return "YYYY-MM-DD";
  if (/^\d{1,2}\.\d{1,2}\.\d{4}/.test(cell)) return "DD.MM.YYYY";
  if (/^\d{1,2}-\d{1,2}-\d{4}/.test(cell)) return "DD-MM-YYYY";
  return "DD/MM/YYYY";
}

export function emptyDraft(): MappingDraft {
  return {
    bank: "", delimiter: ";", encoding: "utf-8", decimal: ",", dateFormat: "DD/MM/YYYY", date: "", amount: "",
    debit: "", credit: "", label: "", counterparty: "", balance: "", currency: "EUR",
  };
}

export function validateDraft(d: MappingDraft): string | null {
  if (!d.bank.trim()) return "Indique le nom de la banque.";
  if (!d.date) return "Choisis la colonne de la date.";
  if (!d.label) return "Choisis la colonne du libellé.";
  if (!d.amount && !d.debit && !d.credit) return "Choisis la colonne du montant, ou celles du débit et du crédit.";
  return null;
}

const orNull = (s: string) => (s === "" ? null : s);

export function draftToMapping(d: MappingDraft, id: string, now: Date): ColumnMapping {
  return {
    id, bank: d.bank.trim(), delimiter: d.delimiter, encoding: d.encoding, decimal: d.decimal, dateFormat: d.dateFormat,
    columns: {
      date: d.date, amount: orNull(d.amount), debit: orNull(d.debit), credit: orNull(d.credit), label: d.label,
      counterparty: orNull(d.counterparty), balance: orNull(d.balance), currency: null,
    },
    defaultCurrency: d.currency, updatedAt: now.toISOString(),
  };
}
