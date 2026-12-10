import type { BasculeData, Entry, PaidFlags, Profile, Source } from "../model.types";
import type { CaissesData, ReserveStatus } from "../caisses/caisses.types";
import type { ExpensesData } from "../expenses/expenses.types";
import type { Check } from "../checks/checks.types";
import type { MissingStatement } from "../checks/missingStatements";
import type { Deadline } from "../dashboard/dashboard.types";
import type { Account, Statement } from "../statements/statements.types";

export type AlertKind = "deadline" | "payment_overdue" | "statement_missing" | "reserve_low" | "threshold" | "weekly_summary";

export type NotificationChannel = "push" | "email";

export interface QuietHours {
  start: string;
  end: string;
}

export interface NotificationPrefs {
  channels: Record<NotificationChannel, boolean>;
  email: string | null;
  alerts: Record<AlertKind, boolean>;
  leadDays: number;
  paymentGraceDays: number;
  statementDay: number;
  quietHours: QuietHours | null;
  timeZone: string;
}

export interface AlertItem {
  key: string;
  kind: AlertKind;
  title: string;
  body: string;
  url: string;
  date: string | null;
}

export interface NotificationClock {
  date: string;
  time: string;
  weekday: number;
}

export interface OverdueEntry {
  entryId: string;
  label: string;
  client: string;
  date: string;
  amountEur: number;
}

export interface AlertSources {
  deadlines: Deadline[];
  missingStatements: MissingStatement[];
  overdueEntries: OverdueEntry[];
  reserve: ReserveStatus | null;
  checks: Check[];
}

export interface AlertsInput {
  clock: NotificationClock;
  prefs: NotificationPrefs;
  sources: AlertSources;
}

export interface NotificationState {
  profile: Profile;
  sources: Source[];
  entries: Entry[];
  paid: PaidFlags;
  bascule: BasculeData;
  expenses: ExpensesData;
  caisses: CaissesData;
}

export interface SourcesInput {
  state: NotificationState;
  accounts: Account[];
  statements: Statement[];
  today: string;
  prefs: NotificationPrefs;
}

export interface PushPayload {
  title: string;
  body: string;
  url: string;
  tag: string;
  kind: AlertKind | "test";
}

export interface EmailMessage {
  subject: string;
  text: string;
  html: string;
}
