import type { Source } from "../model.types";
import { makeProfile } from "../testing/fixtures";
import { makeAccount } from "../statements/statements.fixtures";
import type { ReconciliationInput } from "./reconciliation.types";

export const clientNord: Source = { id: "s-nord", name: "Client Nord", currency: "EUR", zone: "FR" };
export const acme: Source = { id: "s-acme", name: "Acme Inc.", currency: "USD", zone: "HORS_UE" };

export function makeInput(overrides: Partial<ReconciliationInput> = {}): ReconciliationInput {
  return {
    transactions: [],
    accounts: [makeAccount({ id: "pro", scope: "pro" }), makeAccount({ id: "perso", scope: "perso" })],
    entries: [],
    sources: [clientNord, acme],
    profile: makeProfile({ creationDate: "2025-03-01", urssafFrequency: "mensuelle", cfePerYear: 500 }),
    paid: { urssaf: {}, ir: {}, cfe: {} },
    rates: null,
    ...overrides,
  };
}
