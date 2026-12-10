import { hasColumn } from "./columns";
import type { CsvReader } from "./readers.types";
import { readSimpleCsv } from "./simpleCsv";

const DATE = ["date"];
const AMOUNT = ["montant", "amount"];
const LABEL = ["description", "libelle"];
const BALANCE = ["solde"];
const CURRENCY = ["devise"];
const CATEGORY = ["categorie", "category", "type", "compte", "compte bancaire"];

export const indyReader: CsvReader = {
  id: "indy",
  bank: "Indy",
  matches: (norm) =>
    hasColumn(norm, DATE) &&
    hasColumn(norm, AMOUNT) &&
    hasColumn(norm, ["description"]) &&
    hasColumn(norm, CATEGORY),
  read: (table) =>
    readSimpleCsv(table, { date: DATE, amount: AMOUNT, label: LABEL, balance: BALANCE, currency: CURRENCY }),
};
