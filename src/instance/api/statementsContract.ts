import { z } from "zod";
import {
  accountSchema,
  balanceSnapshotSchema,
  columnMappingSchema,
  statementSchema,
  statementsDataSchema,
  transactionPatchSchema,
  transactionSchema,
  transferLinkSchema,
} from "../../domain/statements/statements.schema";

export const STATEMENTS_API_PATHS = {
  accounts: "/api/accounts",
  account: (id: string) => `/api/accounts/${encodeURIComponent(id)}`,
  statements: "/api/statements",
  statementsImport: "/api/statements/import",
  statementFile: (id: string) => `/api/statements/${encodeURIComponent(id)}/file`,
  transactions: "/api/transactions",
  balances: "/api/balances",
  mappings: "/api/mappings",
  mapping: (id: string) => `/api/mappings/${encodeURIComponent(id)}`,
  fxRates: "/api/fx/rates",
  statementsData: "/api/statements-data",
} as const;

export const MAX_STATEMENT_FILE_BYTES = 5 * 1024 * 1024;

export const accountListSchema = z.object({ accounts: z.array(accountSchema) });
export const accountRemoveResponseSchema = z.object({ removed: z.boolean() });
export const statementListSchema = z.object({ statements: z.array(statementSchema) });
export const transactionListSchema = z.object({ transactions: z.array(transactionSchema) });
export const balanceListSchema = z.object({ balances: z.array(balanceSnapshotSchema) });
export const mappingListSchema = z.object({ mappings: z.array(columnMappingSchema) });

export const commitImportRequestSchema = z.object({
  statement: statementSchema,
  transactions: z.array(transactionSchema),
  balances: z.array(balanceSnapshotSchema),
  transferLinks: z.array(transferLinkSchema),
  file: z.object({ base64: z.string(), mime: z.string().max(100).regex(/^[\w.+-]+\/[\w.+-]+$/) }).nullable(),
});
export const commitImportResponseSchema = z.object({
  inserted: z.number().int().min(0),
  skipped: z.number().int().min(0),
});

export const patchTransactionsRequestSchema = z.object({ patches: z.array(transactionPatchSchema) });

export const ecbRateSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  currency: z.string().length(3),
  perEur: z.number().positive(),
});
export const fxRatesResponseSchema = z.object({ rates: z.array(ecbRateSchema) });

export const statementsDataResponseSchema = statementsDataSchema;
export const replaceStatementsDataRequestSchema = statementsDataSchema;

export type CommitImportRequest = z.infer<typeof commitImportRequestSchema>;
export type CommitImportResponse = z.infer<typeof commitImportResponseSchema>;
export type PatchTransactionsRequest = z.infer<typeof patchTransactionsRequestSchema>;
export type FxRatesResponse = z.infer<typeof fxRatesResponseSchema>;
