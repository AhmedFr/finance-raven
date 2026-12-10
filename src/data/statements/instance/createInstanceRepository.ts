import type { Requester } from "../../../instance/api/request";
import { createRequester } from "../../../instance/api/request";
import {
  STATEMENTS_API_PATHS as PATHS,
  accountListSchema,
  accountRemoveResponseSchema,
  balanceListSchema,
  commitImportResponseSchema,
  fxRatesResponseSchema,
  mappingListSchema,
  statementListSchema,
  statementsDataResponseSchema,
  transactionListSchema,
  type CommitImportRequest,
} from "../../../instance/api/statementsContract";
import type { ImportBatch } from "../../../domain/statements/statements.types";
import type { StatementsRepository } from "../statementsRepository.types";
import { bytesToBase64 } from "./base64";

function toRequest(batch: ImportBatch): CommitImportRequest {
  const { statement, transactions, balances, transferLinks, file } = batch;
  return {
    statement: { ...statement, hasFile: file !== null },
    transactions,
    balances,
    transferLinks,
    file: file ? { base64: bytesToBase64(file.bytes), mime: file.mime } : null,
  };
}

export function createInstanceRepository(fetchImpl: typeof fetch): StatementsRepository {
  const http: Requester = createRequester(fetchImpl);
  return {
    kind: "instance",
    listAccounts: async () => (await http("GET", PATHS.accounts, { schema: accountListSchema })).accounts,
    async saveAccount(account) {
      await http("PUT", PATHS.account(account.id), { body: account });
      return account;
    },
    removeAccount: async (id) => (await http("DELETE", PATHS.account(id), { schema: accountRemoveResponseSchema })).removed,
    listStatements: async () => (await http("GET", PATHS.statements, { schema: statementListSchema })).statements,
    listTransactions: async () => (await http("GET", PATHS.transactions, { schema: transactionListSchema })).transactions,
    listBalances: async () => (await http("GET", PATHS.balances, { schema: balanceListSchema })).balances,
    commitImport: (batch) => http("POST", PATHS.statementsImport, { body: toRequest(batch), schema: commitImportResponseSchema }),
    async patchTransactions(patches) {
      if (patches.length > 0) await http("PATCH", PATHS.transactions, { body: { patches } });
    },
    listMappings: async () => (await http("GET", PATHS.mappings, { schema: mappingListSchema })).mappings,
    async saveMapping(mapping) {
      await http("PUT", PATHS.mapping(mapping.id), { body: mapping });
      return mapping;
    },
    async listRates(from, to) {
      const query = new URLSearchParams({ from, to }).toString();
      return (await http("GET", `${PATHS.fxRates}?${query}`, { schema: fxRatesResponseSchema })).rates;
    },
    exportAll: () => http("GET", PATHS.statementsData, { schema: statementsDataResponseSchema }),
    async replaceAll(data) {
      await http("PUT", PATHS.statementsData, { body: data });
    },
  };
}
