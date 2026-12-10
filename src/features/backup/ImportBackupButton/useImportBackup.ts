import { useRef, useState } from "react";
import { parseBackup } from "../../../backup/backup";
import { importKeeps } from "../../../backup/importKeeps";
import type { ImportKeeps } from "../../../backup/importKeeps";
import { resolveRepository } from "../../../data/statements/resolveRepository";
import { useStatementsStore } from "../../../data/statements/statementsStore";
import type { StatementsData } from "../../../domain/statements/statements.types";
import { importBackupToInstance, useInstanceStatus } from "../../../instance";
import { useAppStore } from "../../../store/appStore";
import type { AppData } from "../../../store/appStore.types";
import { describeImportError } from "../../instance/authErrors";

interface Pending {
  data: AppData;
  statements: StatementsData | null;
  keeps: ImportKeeps;
  text: string;
}

export function useImportBackup(onImported?: () => void) {
  const importData = useAppStore((s) => s.importData);
  const instance = useInstanceStatus((s) => s.mode === "instance");
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const result = parseBackup(text);
    if (inputRef.current) inputRef.current.value = "";
    setError(result.ok ? null : result.error);
    setPending(result.ok ? { data: result.data, statements: result.statements, keeps: importKeeps(result), text } : null);
  };

  const confirm = async () => {
    if (!pending) return;
    if (instance) {
      try {
        await importBackupToInstance(pending.text);
      } catch (e) {
        setError(describeImportError(e));
        return;
      }
    } else {
      try {
        if (pending.statements) await (await resolveRepository("local")).replaceAll(pending.statements);
      } catch (e) {
        setError(describeImportError(e));
        return;
      }
      importData(pending.data, pending.keeps);
    }
    if (instance || pending.statements) {
      try {
        await useStatementsStore.getState().reload();
      } catch {
        useStatementsStore.getState().reset();
      }
    }
    setPending(null);
    onImported?.();
  };

  return { inputRef, pending: pending?.data ?? null, pendingStatements: pending?.statements ?? null, error, instance, onFile, confirm, cancel: () => setPending(null) };
}
