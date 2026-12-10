import { z } from "zod";
import { statementsDataSchema } from "../domain/statements/statements.schema";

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

const baseData = z.object({
  profile,
  sources: z.array(source),
  entries: z.array(entry),
  paid: z.object({ urssaf: flags, ir: flags, cfe: flags }),
});

export const appDataSchema = baseData.extend({ bascule: basculeSchema, expenses: expensesSchema });

const header = { app: z.literal("finance-raven"), exportedAt: z.string() };

export const backupSchema = z.discriminatedUnion("version", [
  z.object({ ...header, version: z.literal(1), data: baseData }),
  z.object({ ...header, version: z.literal(2), data: baseData.extend({ bascule: basculeSchema }) }),
  z.object({ ...header, version: z.literal(3), data: appDataSchema }),
  z.object({ ...header, version: z.literal(4), data: appDataSchema.extend({ statements: statementsDataSchema }) }),
]);
