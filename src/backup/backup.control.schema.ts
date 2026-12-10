import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const fileProof = z.object({
  kind: z.literal("file"),
  fileName: z.string(),
  sha256: z.string(),
  size: z.number().finite().min(0),
  mime: z.string(),
  stored: z.boolean(),
});

const referenceProof = z.object({ kind: z.literal("reference"), text: z.string() });

export const declarationSchema = z.object({
  id: z.string().min(1),
  periodKey: z.string().min(1),
  declaredCa: z.number().finite(),
  declaredContributions: z.number().finite().nullable(),
  filedOn: isoDate,
  proof: z.discriminatedUnion("kind", [fileProof, referenceProof]).nullable(),
});

export const journalKindSchema = z.enum([
  "entry_created",
  "entry_edited",
  "entry_deleted",
  "reconciliation_confirmed",
  "allocation_added",
  "allocation_removed",
  "category_rule_created",
  "category_rule_edited",
  "category_rule_deleted",
  "declaration_saved",
  "declaration_deleted",
  "backup_imported",
]);

export const journalEventSchema = z.object({
  id: z.string().min(1),
  at: z.string().min(1),
  kind: journalKindSchema,
  summary: z.string(),
  subjectId: z.string().nullable(),
  changes: z.array(z.object({ field: z.string(), before: z.string(), after: z.string() })),
});

export const controlSchema = z.object({
  declarations: z.array(declarationSchema),
  journal: z.object({ events: z.array(journalEventSchema), dropped: z.number().int().min(0) }),
});
