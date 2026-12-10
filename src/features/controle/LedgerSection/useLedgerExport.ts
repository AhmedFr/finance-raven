import { useMemo, useState } from "react";
import { ledgerCsv, ledgerRows } from "../../../domain/control";
import { yearOf } from "../../../domain/dates/dates";
import { saveFile } from "../../../lib/download";
import { LEDGER_FILE_ALL, LEDGER_FILE_PREFIX } from "./LedgerSection.constants";
import type { LedgerSectionProps, LedgerYear } from "./LedgerSection.types";

export const ledgerFilename = (year: LedgerYear) => `${LEDGER_FILE_PREFIX}-${year === "all" ? LEDGER_FILE_ALL : year}.csv`;

export function useLedgerExport({ ledger, entries, sources, accounts, transactions }: LedgerSectionProps) {
  const [year, setYear] = useState<LedgerYear>("all");
  const years = useMemo(
    () => [...new Set(entries.filter((e) => e.status === "recu").map((e) => yearOf(e.date)))].sort((a, b) => b - a),
    [entries],
  );
  const count = useMemo(
    () => ledgerRows({ ledger, sources, transactions, accounts, year: year === "all" ? null : year }).length,
    [ledger, sources, transactions, accounts, year],
  );
  const download = () => {
    const rows = ledgerRows({ ledger, sources, transactions, accounts, year: year === "all" ? null : year });
    return saveFile(ledgerFilename(year), ledgerCsv(rows), "text/csv");
  };
  return { year, setYear, years, count, download };
}
