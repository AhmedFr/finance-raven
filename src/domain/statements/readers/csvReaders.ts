import { indyReader } from "./indy";
import { lclCsvReader } from "./lclCsv";
import type { CsvReader } from "./readers.types";
import { revolutReader } from "./revolut";
import { wiseReader } from "./wise";

export const CSV_READERS: CsvReader[] = [wiseReader, revolutReader, indyReader, lclCsvReader];
