import type { AppData } from "../store/appStore.types";
import { defaultBascule, defaultExpenses } from "../store/defaults";
import { backupSchema } from "./backup.schema";

export const BACKUP_ERRORS = {
  notJson: "Ce fichier n'est pas un JSON valide.",
  invalid: "Ce fichier n'est pas une sauvegarde finance-raven valide.",
  orphan: "Sauvegarde incohérente : un encaissement référence une source inconnue.",
  orphanBascule: "Sauvegarde incohérente : une projection ou une activité référence une source inconnue.",
} as const;

export type ParseResult = { ok: true; data: AppData; exportedAt: string } | { ok: false; error: string };

export function serializeBackup(data: AppData, now: Date): string {
  const { profile, sources, entries, paid, bascule, expenses } = data;
  return JSON.stringify(
    { app: "finance-raven", version: 3, exportedAt: now.toISOString(), data: { profile, sources, entries, paid, bascule, expenses } },
    null,
    2,
  );
}

export function parseBackup(text: string): ParseResult {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: BACKUP_ERRORS.notJson };
  }
  const result = backupSchema.safeParse(json);
  if (!result.success) return { ok: false, error: BACKUP_ERRORS.invalid };
  const { data, exportedAt } = result.data;
  const sourceIds = new Set(data.sources.map((s) => s.id));
  if (data.entries.some((e) => !sourceIds.has(e.sourceId))) return { ok: false, error: BACKUP_ERRORS.orphan };
  const bascule = "bascule" in data ? data.bascule : defaultBascule();
  const expenses = "expenses" in data ? data.expenses : defaultExpenses();
  const referenced = [...bascule.projections.map((p) => p.sourceId), ...bascule.activities.flatMap((a) => a.sourceIds)];
  if (referenced.some((id) => !sourceIds.has(id))) return { ok: false, error: BACKUP_ERRORS.orphanBascule };
  return { ok: true, data: { ...data, bascule, expenses } as AppData, exportedAt };
}
