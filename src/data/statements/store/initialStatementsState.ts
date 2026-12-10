import type { StatementsState } from "../statementsStore.types";

export const INITIAL_STATEMENTS_STATE: StatementsState = {
  status: "idle",
  loadedFor: null,
  error: null,
  repositoryKind: null,
  accounts: [],
  statements: [],
  transactions: [],
  balances: [],
  mappings: [],
  rates: [],
  ratesRange: null,
};
