import { useCallback, useEffect, useMemo, useState } from "react";
import type { ColumnMapping, ReadResult } from "../../../../domain/statements/statements.types";
import { readStatementFile } from "../../../../domain/statements/readers";
import { useRates, useStatementsData, useStatementsStore } from "../../data";
import { currentRateLookup } from "./currentRateLookup";
import { batchPeriodRange, buildBuckets, buildDefaultChoices, sortReadyFiles } from "./importBuckets";
import { loadFile } from "./importFile";
import type { FailedFile, GroupChoice, ImportState, ImportTotals, LoadedFile, ReadyFile } from "./importFlow.types";
import { planReady } from "./planReady";

const READ_ERROR = "Impossible de lire ce fichier.";

function formatErrors(failedFiles: FailedFile[]): string {
  if (failedFiles.length === 1) return failedFiles[0].message;
  return failedFiles.map((f) => `${f.fileName} : ${f.message}`).join(" ");
}

function transitionAfterRead(
  readyFiles: ReadyFile[],
  pendingMapping: LoadedFile[],
  failedFiles: FailedFile[],
  accounts: ReturnType<typeof useStatementsData>["accounts"],
): ImportState {
  if (pendingMapping.length > 0) {
    const [first, ...rest] = pendingMapping;
    return { step: "mapping", file: first, message: null, remainingMapping: rest, readyFiles, failedFiles };
  }
  if (readyFiles.length > 0) {
    const sorted = sortReadyFiles(readyFiles);
    const buckets = buildBuckets(sorted);
    const choices = buildDefaultChoices(buckets, accounts);
    return {
      step: "ready",
      files: sorted,
      failedFiles,
      buckets,
      choices,
      importedAt: new Date().toISOString(),
      error: null,
      committing: null,
    };
  }
  return { step: "idle", error: failedFiles.length > 0 ? formatErrors(failedFiles) : READ_ERROR };
}

export function useImportFlow() {
  const data = useStatementsData();
  const { lookup } = useRates();
  const kind = useStatementsStore((s) => s.repositoryKind);
  const ensureRates = useStatementsStore((s) => s.ensureRates);
  const saveAccount = useStatementsStore((s) => s.saveAccount);
  const saveMapping = useStatementsStore((s) => s.saveMapping);
  const commitImport = useStatementsStore((s) => s.commitImport);
  const [state, setState] = useState<ImportState>({ step: "idle", error: null });

  const selectFiles = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return;
      setState({ step: "reading", progress: { done: 0, total: files.length } });
      const readyFiles: ReadyFile[] = [];
      const pendingMapping: LoadedFile[] = [];
      const failedFiles: FailedFile[] = [];
      const seenHashes = new Set<string>();
      const mappings = useStatementsStore.getState().mappings;

      for (let i = 0; i < files.length; i += 1) {
        const rawFile = files[i];
        try {
          const loaded = await loadFile(rawFile);
          if (seenHashes.has(loaded.sha256)) {
            setState({ step: "reading", progress: { done: i + 1, total: files.length } });
            continue;
          }
          seenHashes.add(loaded.sha256);
          const result: ReadResult = await readStatementFile({ bytes: loaded.bytes, fileName: loaded.name, mapping: null }, mappings);
          if (result.ok) {
            readyFiles.push({ file: loaded, result });
          } else if (result.reason === "unknown_format") {
            pendingMapping.push(loaded);
          } else {
            failedFiles.push({ fileName: loaded.name, message: result.message });
          }
        } catch {
          failedFiles.push({ fileName: rawFile.name, message: READ_ERROR });
        }
        setState({ step: "reading", progress: { done: i + 1, total: files.length } });
      }

      setState(transitionAfterRead(readyFiles, pendingMapping, failedFiles, useStatementsStore.getState().accounts));
    },
    [],
  );

  const submitMapping = useCallback(
    async (mapping: ColumnMapping) => {
      if (state.step !== "mapping") return;
      let result: ReadResult;
      try {
        result = await readStatementFile({ bytes: state.file.bytes, fileName: state.file.name, mapping }, data.mappings);
      } catch {
        setState({ ...state, message: READ_ERROR });
        return;
      }
      if (!result.ok) {
        setState({ ...state, message: result.message });
        return;
      }
      await saveMapping(mapping).catch(() => undefined);
      const updatedMappings = useStatementsStore.getState().mappings;
      const mappingsForRetry = updatedMappings.some((m) => m.id === mapping.id) ? updatedMappings : [...updatedMappings, mapping];
      const readyFiles: ReadyFile[] = [...state.readyFiles, { file: state.file, result }];
      const nextPending: LoadedFile[] = [];
      const failedFiles = [...state.failedFiles];

      for (const queued of state.remainingMapping) {
        try {
          const retried = await readStatementFile({ bytes: queued.bytes, fileName: queued.name, mapping: null }, mappingsForRetry);
          if (retried.ok) readyFiles.push({ file: queued, result: retried });
          else if (retried.reason === "unknown_format") nextPending.push(queued);
          else failedFiles.push({ fileName: queued.name, message: retried.message });
        } catch {
          failedFiles.push({ fileName: queued.name, message: READ_ERROR });
        }
      }

      setState(transitionAfterRead(readyFiles, nextPending, failedFiles, useStatementsStore.getState().accounts));
    },
    [state, data.mappings, saveMapping],
  );

  const skipMapping = useCallback(() => {
    if (state.step !== "mapping") return;
    const failedFiles = [...state.failedFiles, { fileName: state.file.name, message: "Format inconnu ignoré." }];
    setState(transitionAfterRead(state.readyFiles, state.remainingMapping, failedFiles, useStatementsStore.getState().accounts));
  }, [state]);

  const setChoice = useCallback((index: number, choice: GroupChoice) => {
    setState((s) => (s.step === "ready" ? { ...s, choices: s.choices.map((c, i) => (i === index ? choice : c)) } : s));
  }, []);

  const removeFile = useCallback((sha256: string) => {
    setState((s) => {
      if (s.step !== "ready" || s.committing) return s;
      const nextFiles = s.files.filter((item) => item.file.sha256 !== sha256);
      if (nextFiles.length === 0) return { step: "idle", error: null };
      const previous = new Map(s.buckets.map((bucket, idx) => [bucket.key, s.choices[idx]]));
      const buckets = buildBuckets(nextFiles);
      const choices = buildDefaultChoices(buckets, useStatementsStore.getState().accounts, previous);
      return { ...s, files: nextFiles, buckets, choices, error: null };
    });
  }, []);

  const reset = useCallback(() => setState({ step: "idle", error: null }), []);

  const plannedBatch = useMemo(() => {
    if (state.step !== "ready") return { targets: [], items: [] };
    return planReady(state, data.accounts, data.transactions, lookup);
  }, [state, data.accounts, data.transactions, lookup]);

  const range = state.step === "ready" ? batchPeriodRange(state.files) : null;
  const from = range?.from ?? null;
  const to = range?.to ?? null;
  useEffect(() => {
    if (from && to && kind === "instance") void ensureRates(from, to).catch(() => undefined);
  }, [from, to, kind, ensureRates]);

  const confirm = useCallback(async () => {
    if (state.step !== "ready" || state.committing) return;
    const ready = state;
    const initialTotal = plannedBatch.items.length;
    setState({ ...ready, committing: { done: 0, total: initialTotal }, error: null });
    try {
      const period = batchPeriodRange(ready.files);
      if (period && kind === "instance") await ensureRates(period.from, period.to).catch(() => undefined);
      const current = useStatementsStore.getState();
      const batch = planReady(ready, current.accounts, current.transactions, currentRateLookup());
      const totals: ImportTotals = { files: ready.files.length, inserted: 0, duplicates: 0, transfers: 0 };
      const totalItems = batch.items.length;
      for (let i = 0; i < totalItems; i += 1) {
        const item = batch.items[i];
        setState({ ...ready, committing: { done: i, total: totalItems }, error: null });
        if (item.isNew) await saveAccount(item.account);
        const outcome = await commitImport(item.plan, { bytes: item.readyFile.file.bytes, mime: item.readyFile.file.mime });
        totals.inserted += outcome.inserted;
        totals.duplicates += item.plan.duplicateCount + outcome.skipped;
        totals.transfers += item.plan.transferCount;
      }
      setState({ step: "summary", totals, failedFiles: ready.failedFiles });
    } catch {
      setState({ ...ready, committing: null, error: "L'import a échoué. Rien n'a été perdu, réessaie." });
    }
  }, [state, plannedBatch.items.length, kind, ensureRates, saveAccount, commitImport]);

  return {
    state,
    planned: plannedBatch.targets,
    accounts: data.accounts,
    selectFiles,
    submitMapping,
    skipMapping,
    setChoice,
    removeFile,
    confirm,
    reset,
  };
}
