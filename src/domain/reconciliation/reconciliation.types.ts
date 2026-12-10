import type { Entry, EntryStatus, PaidFlags, Profile, Source } from "../model.types";
import type { RateLookup } from "../fx/rates.types";
import type { Account, Transaction } from "../statements/statements.types";

export type TaxPaymentKind = keyof PaidFlags;

export interface ReceiptPatch {
  status: Extract<EntryStatus, "recu">;
  date: string;
  amount: number;
  eurReceived: number | null;
}

export interface ReceiptSuggestion {
  kind: "receipt";
  id: string;
  transactionId: string;
  entryId: string;
  patch: ReceiptPatch;
  score: number;
}

export interface TaxPaymentSuggestion {
  kind: "taxPayment";
  id: string;
  transactionId: string;
  paidKind: TaxPaymentKind;
  key: string;
  ref: string;
  label: string;
}

export type Suggestion = ReceiptSuggestion | TaxPaymentSuggestion;

export interface ReconciliationInput {
  transactions: Transaction[];
  accounts: Account[];
  entries: Entry[];
  sources: Source[];
  profile: Profile;
  paid: PaidFlags;
  rates: RateLookup | null;
}

export type EntryDraft = Omit<Entry, "id" | "sourceId"> & { sourceId: string | null };

export interface EntryDraftInput {
  transaction: Transaction;
  sources: Source[];
  rates: RateLookup | null;
}
