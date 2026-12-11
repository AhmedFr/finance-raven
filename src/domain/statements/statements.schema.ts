import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const currency = z.enum(["EUR", "USD", "GBP", "CHF"]);
const id = z.string().min(1).max(200);
const nullableText = z.string().max(500).nullable();
const expenseRef = z.string().regex(/^(purchase|subscription):.{1,200}$/);

export const accountSchema = z.object({
  id,
  bank: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  currency,
  scope: z.enum(["pro", "perso"]),
  kind: z.enum(["courant", "epargne", "investissement"]),
  openingBalance: z.object({ date: isoDate, amount: z.number().finite() }).nullable(),
});

export const readerIdSchema = z.enum([
  "wise",
  "revolut",
  "lcl-csv",
  "lcl-ofx",
  "lcl-pdf",
  "trade-republic-pdf",
  "indy",
  "ofx",
  "csv-mapping",
]);

export const statementSchema = z.object({
  id,
  accountId: id,
  readerId: readerIdSchema,
  fileName: z.string().max(255),
  sha256: z.string().regex(/^[0-9a-f]{64}$/),
  periodStart: isoDate,
  periodEnd: isoDate,
  importedAt: z.string(),
  transactionCount: z.number().int().min(0),
  hasFile: z.boolean(),
});

export const transactionSchema = z.object({
  id,
  accountId: id,
  statementId: id.nullable(),
  date: isoDate,
  amount: z.number().finite(),
  currency,
  rawLabel: z.string().max(500),
  counterparty: nullableText,
  fingerprint: z.string().min(1).max(200),
  categoryId: id.nullable(),
  categoryRuleId: id.nullable().default(null),
  transferPairId: id.nullable(),
  entryId: id.nullable(),
  taxPaymentRef: z.string().max(100).nullable(),
  expenseRef: expenseRef.nullable().default(null),
});

export const transactionLinksPatchSchema = z
  .object({
    categoryId: id.nullable(),
    categoryRuleId: id.nullable(),
    transferPairId: id.nullable(),
    entryId: id.nullable(),
    taxPaymentRef: z.string().max(100).nullable(),
    expenseRef: expenseRef.nullable(),
  })
  .partial();

export const transactionPatchSchema = z.object({ id, patch: transactionLinksPatchSchema });

export const balanceSnapshotSchema = z.object({
  id,
  accountId: id,
  statementId: id.nullable(),
  date: isoDate,
  amount: z.number().finite(),
  source: z.enum(["releve", "saisie"]),
});

const columnName = z.string().max(120);

export const columnMappingSchema = z.object({
  id,
  bank: z.string().trim().min(1).max(80),
  delimiter: z.enum([";", ",", "\t"]),
  encoding: z.enum(["utf-8", "windows-1252"]),
  decimal: z.enum([",", "."]),
  dateFormat: z.enum(["DD/MM/YYYY", "DD-MM-YYYY", "DD.MM.YYYY", "YYYY-MM-DD", "MM/DD/YYYY"]),
  columns: z.object({
    date: columnName,
    amount: columnName.nullable(),
    debit: columnName.nullable(),
    credit: columnName.nullable(),
    label: columnName,
    counterparty: columnName.nullable(),
    balance: columnName.nullable(),
    currency: columnName.nullable(),
  }),
  defaultCurrency: currency,
  updatedAt: z.string(),
});

export const statementsDataSchema = z.object({
  accounts: z.array(accountSchema),
  statements: z.array(statementSchema),
  transactions: z.array(transactionSchema),
  balances: z.array(balanceSnapshotSchema),
  mappings: z.array(columnMappingSchema),
});

export const transferLinkSchema = z.object({ transactionId: id, transferPairId: id });
