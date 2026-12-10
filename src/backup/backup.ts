import type { StatementsData } from "../domain/statements/statements.types";
import type { AppData } from "../store/appStore.types";
import { defaultGuide } from "../domain/guide";
import { defaultPatrimoine } from "../domain/assets";
import { defaultCaisses, hasOrphanCaisses } from "../domain/caisses";
import { defaultBascule, defaultBudgetData, defaultControlData, defaultExpenses } from "../store/defaults";
import { BACKUP_VERSION } from "./backup.constants";
import { backupSchema } from "./backup.schema";
import { hasOrphanBudget } from "./budgetIntegrity";
import { hasOrphanStatements } from "./statementsIntegrity";

export const BACKUP_ERRORS = {
  notJson: "Ce fichier n'est pas un JSON valide.",
  invalid: "Ce fichier n'est pas une sauvegarde finance-raven valide.",
  orphan: "Sauvegarde incohérente : un encaissement référence une source inconnue.",
  orphanBascule: "Sauvegarde incohérente : une projection ou une activité référence une source inconnue.",
  orphanCaisses: "Sauvegarde incohérente : une affectation ou la règle de répartition référence une caisse inconnue.",
  orphanBudget: "Sauvegarde incohérente : une règle, une dépense ou une transaction référence une catégorie inconnue.",
  orphanStatements: "Sauvegarde incohérente : une transaction, un relevé ou un solde référence un compte inconnu.",
} as const;

export type ParseResult =
  | { ok: true; data: AppData; statements: StatementsData | null; hasBudget: boolean; hasPatrimoine: boolean; hasGuide: boolean; exportedAt: string }
  | { ok: false; error: string };

export function serializeBackup(data: AppData, statements: StatementsData, now: Date): string {
  const { profile, sources, entries, paid, bascule, expenses, caisses, budget, patrimoine, control, guide } = data;
  return JSON.stringify(
    { app: "finance-raven", version: BACKUP_VERSION, exportedAt: now.toISOString(), data: { profile, sources, entries, paid, bascule, expenses, caisses, budget, patrimoine, control, guide, statements } },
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
  const caisses = "caisses" in data ? data.caisses : defaultCaisses();
  const patrimoine = "patrimoine" in data ? data.patrimoine : defaultPatrimoine();
  if (hasOrphanCaisses(caisses)) return { ok: false, error: BACKUP_ERRORS.orphanCaisses };
  const budget = "budget" in data ? data.budget : defaultBudgetData();
  const control = "control" in data ? data.control : defaultControlData();
  const guide = "guide" in data ? data.guide : defaultGuide();
  const referenced = [...bascule.projections.map((p) => p.sourceId), ...bascule.activities.flatMap((a) => a.sourceIds)];
  if (referenced.some((id) => !sourceIds.has(id))) return { ok: false, error: BACKUP_ERRORS.orphanBascule };
  const statements = "statements" in data ? data.statements : null;
  if (statements && hasOrphanStatements(statements)) return { ok: false, error: BACKUP_ERRORS.orphanStatements };
  if ("budget" in data && hasOrphanBudget(budget, expenses, statements)) return { ok: false, error: BACKUP_ERRORS.orphanBudget };
  const { profile, sources, entries, paid } = data;
  return { ok: true, data: { profile, sources, entries, paid, bascule, expenses, caisses, budget, patrimoine, control, guide }, statements, hasBudget: "budget" in data, hasPatrimoine: "patrimoine" in data, hasGuide: "guide" in data, exportedAt };
}
