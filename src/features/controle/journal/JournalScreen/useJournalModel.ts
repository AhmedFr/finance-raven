import { useMemo, useState } from "react";
import { filterJournal, JOURNAL_LIMIT, journalCsv } from "../../../../domain/journal";
import { CONTROL_FILENAMES } from "../../../../domain/control";
import { saveFile } from "../../../../lib/download";
import { useAppStore } from "../../../../store/appStore";
import { EMPTY_FILTERS, JOURNAL_EXPORT_ERROR } from "../journal.constants";
import type { JournalFilterState } from "../journal.types";
import { localDay } from "../localDay";
import { toJournalFilter } from "../toJournalFilter";

export function useJournalModel() {
  const journal = useAppStore((s) => s.control.journal);
  const [filters, setFilters] = useState<JournalFilterState>(EMPTY_FILTERS);
  const events = useMemo(() => filterJournal(journal.events, toJournalFilter(filters), localDay), [journal.events, filters]);
  const [exportError, setExportError] = useState<string | null>(null);
  const exportCsv = async () => {
    setExportError(null);
    try {
      await saveFile(CONTROL_FILENAMES.journal, journalCsv(events), "text/csv");
    } catch {
      setExportError(JOURNAL_EXPORT_ERROR);
    }
  };
  return { exportError, filters, setFilters, events, total: journal.events.length, dropped: journal.dropped, limit: JOURNAL_LIMIT, exportCsv };
}
