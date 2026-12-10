import { isCalendarDate, normalizeHistory } from "../domain/assets";
import { z } from "zod";
import { statementsDataSchema } from "../domain/statements/statements.schema";
import { guideSchema } from "./backup.guide.schema";
import { controlSchema } from "./backup.control.schema";

export { controlSchema, declarationSchema, journalEventSchema } from "./backup.control.schema";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const currency = z.enum(["EUR", "USD", "GBP", "CHF"]);
const zone = z.enum(["FR", "UE", "HORS_UE"]);
const flags = z.record(z.string(), z.boolean());

const profile = z.object({
  activity: z.enum(["bnc_ssi", "bnc_cipav", "bic_services", "bic_vente"]),
  creationDate: isoDate,
  urssafFrequency: z.enum(["mensuelle", "trimestrielle"]),
  acre: z.boolean(),
  versementLiberatoire: z.boolean(),
  fiscalParts: z.number().min(1),
  otherIncomeByYear: z.record(z.string(), z.number()),
  monthlyBudget: z.number().min(0),
  cfePerYear: z.number().min(0),
  fxToEur: z.object({ USD: z.number().positive(), GBP: z.number().positive(), CHF: z.number().positive() }),
  rateOverrides: z.object({
    cotisRate: z.number(), cfpRate: z.number(), vflRate: z.number(), abattementRate: z.number(),
  }).partial(),
});

const source = z.object({ id: z.string().min(1), name: z.string(), currency, zone });

const entry = z.object({
  id: z.string().min(1),
  date: isoDate,
  sourceId: z.string(),
  label: z.string(),
  amount: z.number().min(0),
  currency,
  eurReceived: z.number().min(0).nullable(),
  status: z.enum(["recu", "prevu"]),
  zone,
});

const activity = z.object({
  id: z.string().min(1),
  label: z.string(),
  nature: z.enum(["bnc", "bic_services", "bic_vente", "bic_location"]),
  status: z.enum(["declaree", "a_declarer", "idee"]),
  sourceIds: z.array(z.string()),
  invoiceMentions: z.array(z.string()),
  insurance: z.string().nullable(),
  notes: z.string(),
});

const segment = z.object({
  id: z.string().min(1),
  from: isoDate,
  to: isoDate.nullable(),
  monthlyAmount: z.number().min(0),
  currency,
}).refine((x) => x.to === null || x.to >= x.from, { path: ["to"] });

const projection = z.object({
  sourceId: z.string(),
  lagMonths: z.union([z.literal(0), z.literal(1)]),
  segments: z.array(segment),
});

const scenario = z.object({
  year: z.number().int(),
  revenueOverride: z.number().nullable(),
  annualCharges: z.number().nullable(),
  salaryShare: z.number().min(0).max(1),
  dividendShare: z.number().min(0).max(1),
  fiscalParts: z.number().nullable(),
  otherHouseholdIncome: z.number().nullable(),
});

export const basculeSchema = z.object({
  activities: z.array(activity),
  projections: z.array(projection),
  scenarios: z.array(scenario),
  questions: z.array(z.object({ id: z.string().min(1), text: z.string(), answer: z.string().nullable() })),
  charges: z.array(z.object({ id: z.string().min(1), year: z.number().int(), label: z.string(), amount: z.number() })),
  accountantMeetingDate: isoDate.nullable(),
  goals: z.string(),
});

const price = z.object({
  id: z.string().min(1),
  from: isoDate,
  amount: z.number().min(0),
  currency,
  period: z.enum(["mensuel", "annuel"]),
  planLabel: z.string().nullable(),
});

const scope = z.enum(["pro", "perso"]);

const purchase = z.object({
  id: z.string().min(1),
  date: isoDate,
  label: z.string(),
  amount: z.number().min(0),
  currency,
  scope,
  categoryId: z.string(),
  notes: z.string(),
});

const subscription = z.object({
  id: z.string().min(1),
  label: z.string(),
  scope,
  categoryId: z.string(),
  prices: z.array(price).min(1),
  endDate: isoDate.nullable(),
});

export const expensesSchema = z.object({ purchases: z.array(purchase), subscriptions: z.array(subscription) });

export const envelopeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  goal: z.number().finite().min(0).nullable(),
  targetDate: isoDate.nullable(),
  accountId: z.string().nullable(),
  priority: z.number().int(),
  kind: z.enum(["reserve_fiscale", "vie_courante", "epargne"]),
});

export const allocationSchema = z.object({
  id: z.string().min(1),
  envelopeId: z.string(),
  date: isoDate,
  amount: z.number().finite(),
  origin: z.enum(["split", "tax_payment", "manual", "opening"]),
  transactionId: z.string().nullable(),
  entryId: z.string().nullable(),
  taxPaymentRef: z.string().nullable(),
});

const percent = z.number().finite().min(0).max(100);

export const splitStepSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("percent_of_gross"), envelopeId: z.string(), percent }),
  z.object({ kind: z.literal("fixed"), envelopeId: z.string(), amount: z.number().finite().min(0) }),
  z.object({
    kind: z.literal("remainder"),
    shares: z.array(z.object({ envelopeId: z.string(), percent, capAtGoal: z.boolean() })),
  }),
]);

export const ruleSchema = z.object({ steps: z.array(splitStepSchema) });

export const caissesSchema = z.object({
  setupAt: isoDate.nullable(),
  trackFrom: isoDate.nullable(),
  envelopes: z.array(envelopeSchema),
  allocations: z.array(allocationSchema),
  rule: ruleSchema,
  dismissed: z.array(z.string()),
});

const assetValueSchema = z.object({ id: z.string().min(1), date: isoDate.refine(isCalendarDate), amount: z.number().finite().min(0) });

export const assetSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  kind: z.enum(["immobilier", "placement", "vehicule", "autre"]),
  valueHistory: z.array(assetValueSchema).min(1).transform(normalizeHistory),
});

export const patrimoineSchema = z.object({ assets: z.array(assetSchema) });

const baseData = z.object({
  profile,
  sources: z.array(source),
  entries: z.array(entry),
  paid: z.object({ urssaf: flags, ir: flags, cfe: flags }),
});

export const appDataV4Schema = baseData.extend({ bascule: basculeSchema, expenses: expensesSchema });

export const appDataV5Schema = appDataV4Schema.extend({ caisses: caissesSchema });

const category = z.object({
  id: z.string().min(1),
  label: z.string(),
  scope,
  monthlyTarget: z.number().finite().min(0).nullable(),
  archived: z.boolean(),
});

const rule = z.object({
  id: z.string().min(1),
  match: z.string(),
  categoryId: z.string(),
  accountId: z.string().nullable(),
  sign: z.enum(["debit", "credit"]).nullable(),
  priority: z.number().finite(),
  createdAt: z.string(),
});

const repayment = z.object({
  id: z.string().min(1),
  date: isoDate,
  amount: z.number().finite().positive(),
  transactionId: z.string().nullable(),
});

const debt = z.object({
  id: z.string().min(1),
  creditor: z.string(),
  amount: z.number().finite().positive(),
  startDate: isoDate,
  schedule: z.object({ monthlyAmount: z.number().finite().min(0), firstDueDate: isoDate }).nullable(),
  repayments: z.array(repayment),
});

export const budgetSchema = z.object({
  categories: z.array(category),
  rules: z.array(rule),
  totalTarget: z.number().finite().min(0).nullable(),
  debts: z.array(debt),
});

export const appDataV6Schema = appDataV5Schema.extend({ budget: budgetSchema });

export const appDataV7Schema = appDataV6Schema.extend({ patrimoine: patrimoineSchema });

export const appDataV8Schema = appDataV7Schema.extend({ control: controlSchema });

export const appDataSchema = appDataV8Schema.extend({ guide: guideSchema });

const header = { app: z.literal("finance-raven"), exportedAt: z.string() };

export const backupSchema = z.discriminatedUnion("version", [
  z.object({ ...header, version: z.literal(1), data: baseData }),
  z.object({ ...header, version: z.literal(2), data: baseData.extend({ bascule: basculeSchema }) }),
  z.object({ ...header, version: z.literal(3), data: appDataV4Schema }),
  z.object({ ...header, version: z.literal(4), data: appDataV4Schema.extend({ statements: statementsDataSchema }) }),
  z.object({ ...header, version: z.literal(5), data: appDataV5Schema.extend({ statements: statementsDataSchema }) }),
  z.object({ ...header, version: z.literal(6), data: appDataV6Schema.extend({ statements: statementsDataSchema }) }),
  z.object({ ...header, version: z.literal(7), data: appDataV7Schema.extend({ statements: statementsDataSchema }) }),
  z.object({ ...header, version: z.literal(8), data: appDataV8Schema.extend({ statements: statementsDataSchema }) }),
  z.object({ ...header, version: z.literal(9), data: appDataSchema.extend({ statements: statementsDataSchema }) }),
]);
