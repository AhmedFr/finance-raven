import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnMapping, ReadResult } from "../../../../domain/statements/statements.types";
import { readStatement } from "../../../../domain/statements/readers";
import { useRates, useStatementsData, useStatementsStore } from "../../data";
import { loadFile } from "./importFile";
import type { GroupChoice, ImportState, ImportTotals, LoadedFile } from "./importFlow.types";
import { defaultChoice, groupByCurrency } from "./importGroups";
import { planReady } from "./planReady";
import { currentRateLookup } from "./currentRateLookup";

const READ_ERROR = "Impossible de lire ce fichier.";

export function useImportFlow() {
  const data = useStatementsData();
  const { lookup } = useRates();
  const kind = useStatementsStore((s) => s.repositoryKind);
  const ensureRates = useStatementsStore((s) => s.ensureRates);
  const saveAccount = useStatementsStore((s) => s.saveAccount);
  const saveMapping = useStatementsStore((s) => s.saveMapping);
  const commitImport = useStatementsStore((s) => s.commitImport);
  const [state, setState] = useState<ImportState>({ step: "idle", error: null });

  const read = useCallback(
    async (file: LoadedFile, mapping: ColumnMapping | null) => {
      let result: ReadResult;
      try {
        result = readStatement({ bytes: file.bytes, fileName: file.name, mapping }, data.mappings);
      } catch {
        setState(mapping ? { step: "mapping", file, message: READ_ERROR } : { step: "idle", error: READ_ERROR });
        return;
      }
      if (result.ok) {
        if (mapping) await saveMapping(mapping).catch(() => undefined);
        const choices = groupByCurrency(result).map((g) => defaultChoice(g, result.bank, data.accounts));
        setState({ step: "ready", file, result, choices, importedAt: new Date().toISOString(), error: null, committing: false });
      } else if (mapping || result.reason === "unknown_format") {
        setState({ step: "mapping", file, message: mapping ? result.message : null });
      } else {
        setState({ step: "idle", error: result.message });
      }
    },
    [data.mappings, data.accounts, saveMapping],
  );

  const selectFile = useCallback(
    async (file: File) => {
      setState({ step: "reading" });
      try {
        await read(await loadFile(file), null);
      } catch {
        setState({ step: "idle", error: READ_ERROR });
      }
    },
    [read],
  );

  const submitMapping = useCallback(
    async (mapping: ColumnMapping) => {
      if (state.step === "mapping") await read(state.file, mapping);
    },
    [read, state],
  );

  const setChoice = useCallback((index: number, choice: GroupChoice) => {
    setState((s) => (s.step === "ready" ? { ...s, choices: s.choices.map((c, i) => (i === index ? choice : c)) } : s));
  }, []);

  const reset = useCallback(() => setState({ step: "idle", error: null }), []);

  const planned = useMemo(() => {
    if (state.step !== "ready") return [];
    return planReady(state, data.accounts, data.transactions, lookup);
  }, [state, data.accounts, data.transactions, lookup]);

  const from = state.step === "ready" ? state.result.periodStart : null;
  const to = state.step === "ready" ? state.result.periodEnd : null;
  useEffect(() => {
    if (from && to && kind === "instance") void ensureRates(from, to).catch(() => undefined);
  }, [from, to, kind, ensureRates]);

  const confirm = useCallback(async () => {
    if (state.step !== "ready" || state.committing) return;
    const ready = state;
    setState({ ...ready, committing: true, error: null });
    try {
      if (kind === "instance") await ensureRates(ready.result.periodStart, ready.result.periodEnd).catch(() => undefined);
      const current = useStatementsStore.getState();
      const plans = planReady(ready, current.accounts, current.transactions, currentRateLookup());
      const totals: ImportTotals = { inserted: 0, duplicates: 0, transfers: 0 };
      for (const p of plans) {
        if (p.isNew) await saveAccount(p.account);
        const outcome = await commitImport(p.plan, { bytes: ready.file.bytes, mime: ready.file.mime });
        totals.inserted += outcome.inserted;
        totals.duplicates += p.plan.duplicateCount + outcome.skipped;
        totals.transfers += p.plan.transferCount;
      }
      setState({ step: "summary", totals });
    } catch {
      setState({ ...ready, committing: false, error: "L'import a échoué. Rien n'a été perdu, réessaie." });
    }
  }, [state, kind, ensureRates, saveAccount, commitImport]);

  return { state, planned, accounts: data.accounts, selectFile, submitMapping, setChoice, confirm, reset };
}
