import { hasColumn } from "./columns";
import type { CsvReader } from "./readers.types";
import { readSimpleCsv } from "./simpleCsv";

const DATE = ["date", "date operation", "date de l'operation"];
const AMOUNT = ["montant", "montant en euros", "montant (eur)"];
const LABEL = ["libelle", "libelle operation", "intitule", "libelle de l'operation"];
const BALANCE = ["solde", "solde en euros"];
const CURRENCY = ["devise"];

export const lclCsvReader: CsvReader = {
  id: "lcl-csv",
  bank: "LCL",
  matches: (norm) => hasColumn(norm, DATE) && hasColumn(norm, AMOUNT) && hasColumn(norm, LABEL),
  read: (table) =>
    readSimpleCsv(table, { date: DATE, amount: AMOUNT, label: LABEL, balance: BALANCE, currency: CURRENCY }),
};
