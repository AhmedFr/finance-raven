import type { Account, Statement } from "../statements/statements.types";
import type { AlertItem, AlertSources, NotificationClock, NotificationPrefs, NotificationState } from "./notifications.types";
import { defaultCaisses } from "../caisses/defaults";
import { makeEntry, makeProfile } from "../testing/fixtures";
import { DEFAULT_NOTIFICATION_PREFS } from "./notifications.constants";

export const FIXTURE_TODAY = "2026-12-15";

export const prefsAll = (over: Partial<NotificationPrefs> = {}): NotificationPrefs => ({
  ...DEFAULT_NOTIFICATION_PREFS,
  alerts: { ...DEFAULT_NOTIFICATION_PREFS.alerts, weekly_summary: true },
  ...over,
});

export const clockOf = (date: string, weekday: number, time = "10:00"): NotificationClock => ({ date, time, weekday });

export function makeState(over: Partial<NotificationState> = {}): NotificationState {
  return {
    profile: makeProfile({ creationDate: "2026-01-15" }),
    sources: [{ id: "s1", name: "Acme", currency: "EUR", zone: "FR" }],
    entries: [
      makeEntry({ id: "r1", date: "2026-11-20", label: "Mission novembre", amount: 2000, zone: "FR", status: "recu" }),
      makeEntry({ id: "p1", date: "2026-12-01", label: "Mission décembre", amount: 1500, zone: "FR", status: "prevu" }),
      makeEntry({ id: "p2", date: "2026-12-12", label: "Mission récente", amount: 500, zone: "FR", status: "prevu" }),
    ],
    paid: { urssaf: {}, ir: {}, cfe: {} },
    bascule: {
      activities: [], projections: [], scenarios: [], questions: [], charges: [],
      accountantMeetingDate: null, goals: "",
    },
    expenses: { purchases: [], subscriptions: [] },
    caisses: defaultCaisses(),
    ...over,
  };
}

export const wiseAccount: Account = {
  id: "acc1", bank: "Wise", label: "Wise Pro", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null,
};

export function makeStatement(over: Partial<Statement> = {}): Statement {
  return {
    id: "st1", accountId: "acc1", readerId: "wise", fileName: "releve.csv", sha256: "a".repeat(64),
    periodStart: "2026-11-01", periodEnd: "2026-11-30", importedAt: "2026-12-01T10:00:00.000Z",
    transactionCount: 3, hasFile: false, ...over,
  };
}

export const emptySources = (over: Partial<AlertSources> = {}): AlertSources => ({
  deadlines: [], missingStatements: [], overdueEntries: [], reserve: null, checks: [], ...over,
});

export const sampleAlert = (over: Partial<AlertItem> = {}): AlertItem => ({
  key: "deadline:urssaf-x", kind: "deadline", title: "URSSAF : déclaration et paiement avant le 31 déc.",
  body: "Détail.", url: "/impots", date: "2026-12-31", ...over,
});
