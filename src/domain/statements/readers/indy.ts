import { hasColumn } from "./columns";
import { findIndyStatementHeader, readIndyStatement } from "./indyStatement";
import type { CsvReader } from "./readers.types";
import { readSimpleCsv } from "./simpleCsv";

const DATE = ["date"];
const AMOUNT = ["montant", "amount"];
const LABEL = ["description", "libelle"];
const BALANCE = ["solde"];
const CURRENCY = ["devise"];
const CATEGORY = ["categorie", "category", "type", "compte", "compte bancaire"];

function matchesSimple(norm: string[]): boolean {
  return (
    hasColumn(norm, DATE) &&
    hasColumn(norm, AMOUNT) &&
    hasColumn(norm, ["description"]) &&
    hasColumn(norm, CATEGORY)
  );
}

export const indyReader: CsvReader = {
  id: "indy",
  bank: "Indy",
  matches: (norm, table) =>
    matchesSimple(norm) || (table !== undefined && findIndyStatementHeader(table) !== null),
  read: (table) => {
    const statementHeader = findIndyStatementHeader(table);
    if (statementHeader) return readIndyStatement(table, statementHeader);
    return readSimpleCsv(table, { date: DATE, amount: AMOUNT, label: LABEL, balance: BALANCE, currency: CURRENCY });
  },
};
