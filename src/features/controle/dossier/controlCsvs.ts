import { CONTROL_FILENAMES, declarationRows, declarationsCsv, ledgerCsv, ledgerRows, reconciliationCsv } from "../../../domain/control";
import { journalCsv } from "../../../domain/journal";
import type { ControlCsvFile, ControlCsvInput } from "./controlCsvs.types";

export const CONTROL_ZIP_FOLDER = "controle";

const inFolder = (name: string) => `${CONTROL_ZIP_FOLDER}/${name}`;

export function buildControlCsvs(input: ControlCsvInput): ControlCsvFile[] {
  const { today, ledger, entries, sources, accounts, transactions, declarations, journal } = input;
  const rows = ledgerRows({ ledger, sources, transactions, accounts, year: null });
  return [
    { filename: inFolder(CONTROL_FILENAMES.ledger), content: ledgerCsv(rows) },
    { filename: inFolder(CONTROL_FILENAMES.reconciliations), content: reconciliationCsv(entries, transactions, sources, accounts) },
    { filename: inFolder(CONTROL_FILENAMES.declarations), content: declarationsCsv(declarationRows(ledger, declarations, today), ledger.profile.creationDate) },
    { filename: inFolder(CONTROL_FILENAMES.journal), content: journalCsv(journal.events) },
  ];
}
