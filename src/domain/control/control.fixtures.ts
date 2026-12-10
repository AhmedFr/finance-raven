import { createLedger } from "../ledger/ledger";
import { makeEntry, makeProfile } from "../testing/fixtures";
import { makeAccount, makeTransaction } from "../statements/statements.fixtures";
import type { Source } from "../model.types";
import type { Statement } from "../statements/statements.types";
import type { ControlInput, Declaration } from "./control.types";
import { defaultControl } from "./defaultControl";

export const SOURCES: Source[] = [
  { id: "s1", name: "Acme", currency: "EUR", zone: "FR" },
  { id: "s2", name: "Globex", currency: "USD", zone: "HORS_UE" },
];

export function makeStatement(overrides: Partial<Statement> = {}): Statement {
  return {
    id: "st1", accountId: "acc-pro", readerId: "wise", fileName: "releve.csv", sha256: "a".repeat(64),
    periodStart: "2026-10-01", periodEnd: "2026-10-31", importedAt: "2026-11-02T10:00:00.000Z", transactionCount: 3, hasFile: false,
    ...overrides,
  };
}

export function makeDeclaration(overrides: Partial<Declaration> = {}): Declaration {
  return {
    id: "d1", periodKey: "m24READ", declaredCa: 1000, declaredContributions: null, filedOn: "2027-01-05", proof: null, ...overrides,
  };
}

export function makeInput(overrides: Partial<ControlInput> = {}): ControlInput {
  const profile = overrides.profile ?? makeProfile();
  const entries = overrides.entries ?? [];
  return {
    today: "2027-02-10",
    ledger: createLedger(profile, entries),
    profile,
    sources: SOURCES,
    entries,
    paid: { urssaf: {}, ir: {}, cfe: {} },
    accounts: [],
    statements: [],
    transactions: [],
    statementsReady: true,
    declarations: [],
    journal: defaultControl().journal,
    mode: "local",
    ...overrides,
  };
}

export { makeAccount, makeEntry, makeProfile, makeTransaction };
