import type { Declaration } from "../../../domain/control/control.types";
import type { JournalEvent } from "../../../domain/journal/journal.types";
import { makeEntry, makeProfile } from "../../../domain/testing/fixtures";
import { makeAccount, makeTransaction } from "../../../domain/statements/statements.fixtures";
import type { Account, Statement, Transaction } from "../../../domain/statements/statements.types";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { seedStatements } from "../../donnees/testing/seedStatements";

export const TODAY = "2026-12-15";
export const CONTROLE_NOW = new Date("2026-12-15T10:00:00");

export const PRO_ACCOUNT: Account = makeAccount({ id: "acc-pro", bank: "Wise", label: "EUR", scope: "pro" });

export const STATEMENT: Statement = {
  id: "st1", accountId: "acc-pro", readerId: "wise", fileName: "wise.csv", sha256: "a".repeat(64),
  periodStart: "2026-11-01", periodEnd: "2026-11-30", importedAt: "2026-12-01T10:00:00.000Z", transactionCount: 1, hasFile: false,
};

export const RECEIVED = [
  makeEntry({ id: "r1", date: "2026-10-05", label: "Mission octobre", amount: 2400, sourceId: "s1", zone: "FR" }),
  makeEntry({ id: "r2", date: "2026-11-05", label: "Mission novembre", amount: 2600, sourceId: "s1", zone: "FR" }),
];

export const DECLARATION: Declaration = {
  id: "d1", periodKey: "m9-9", declaredCa: 2400, declaredContributions: null, filedOn: "2026-11-20",
  proof: { kind: "reference", text: "Accusé 42" },
};

export const EVENT: JournalEvent = {
  id: "ev1", at: "2026-12-10T09:30:00.000Z", kind: "entry_created", summary: "Encaissement créé : Mission octobre", subjectId: "r1", changes: [],
};

export interface ControleSeed {
  accounts?: Account[];
  statements?: Statement[];
  transactions?: Transaction[];
  declarations?: Declaration[];
  events?: JournalEvent[];
  dropped?: number;
}

export function seedControle(seed: ControleSeed = {}) {
  const base = initialState(TODAY);
  useAppStore.setState({
    ...base,
    onboarded: true,
    profile: makeProfile({ creationDate: "2026-06-15" }),
    sources: [{ id: "s1", name: "Client Nord", currency: "EUR", zone: "FR" }],
    entries: RECEIVED,
    control: { declarations: seed.declarations ?? [], journal: { events: seed.events ?? [], dropped: seed.dropped ?? 0 } },
  });
  seedStatements({
    accounts: seed.accounts ?? [], statements: seed.statements ?? [], transactions: seed.transactions ?? [],
  });
}

export { makeTransaction };
