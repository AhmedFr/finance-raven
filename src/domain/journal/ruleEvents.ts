import type { CategoryRule } from "../budget/budget.types";
import type { JournalContext, JournalEvent } from "./journal.types";
import { diffFields } from "./diffFields";
import type { FieldDiff } from "./diffFields";
import { makeEvent } from "./makeEvent";

const SIGN_LABELS = { debit: "Sorties", credit: "Entrées" } as const;
const nameOf = (names: Record<string, string>, id: unknown) => names[String(id)] ?? String(id);

function describe(rule: CategoryRule, categoryName: string): string {
  return `« ${rule.match} » vers ${categoryName}`;
}

export function ruleCreatedEvent(ctx: JournalContext, rule: CategoryRule, categoryName: string): JournalEvent {
  return makeEvent(ctx, "category_rule_created", `Règle créée : ${describe(rule, categoryName)}`, rule.id);
}

export function ruleDeletedEvent(ctx: JournalContext, rule: CategoryRule, categoryName: string): JournalEvent {
  return makeEvent(ctx, "category_rule_deleted", `Règle supprimée : ${describe(rule, categoryName)}`, rule.id);
}

export function ruleEditedEvent(
  ctx: JournalContext,
  before: CategoryRule,
  after: CategoryRule,
  categoryNames: Record<string, string>,
): JournalEvent | null {
  const fields: FieldDiff[] = [
    { field: "Texte", before: before.match, after: after.match, show: (v) => String(v) },
    { field: "Catégorie", before: before.categoryId, after: after.categoryId, show: (v) => nameOf(categoryNames, v) },
    { field: "Compte", before: before.accountId, after: after.accountId, show: (v) => (v === null ? "Tous les comptes" : String(v)) },
    { field: "Sens", before: before.sign, after: after.sign, show: (v) => (v === null ? "Tous" : SIGN_LABELS[v as keyof typeof SIGN_LABELS]) },
    { field: "Priorité", before: before.priority, after: after.priority, show: (v) => String(v) },
  ];
  const changes = diffFields(fields);
  if (changes.length === 0) return null;
  const summary = `Règle modifiée : ${describe(after, nameOf(categoryNames, after.categoryId))} (${changes.map((c) => c.field.toLowerCase()).join(", ")})`;
  return makeEvent(ctx, "category_rule_edited", summary, after.id, changes);
}
