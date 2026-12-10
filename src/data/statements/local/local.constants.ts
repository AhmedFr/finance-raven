export const DB_NAME = "finance-raven-releves";
export const DB_VERSION = 1;

export const STORES = {
  accounts: "accounts",
  statements: "statements",
  transactions: "transactions",
  balances: "balances",
  mappings: "mappings",
} as const;

export const ALL_STORES = Object.values(STORES);

export const INDEXES = {
  byAccount: "accountId",
  byFingerprint: "byAccountFingerprint",
  byBank: "bank",
} as const;

export const UNAVAILABLE_MESSAGE = "Le stockage local du navigateur n'est pas disponible.";
