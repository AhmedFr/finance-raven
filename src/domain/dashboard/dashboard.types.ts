import type { PaidFlags } from "../model.types";
import type { KeyDate } from "../exit/exit.types";
import type { UpcomingChange } from "../expenses/expenses.types";
import type { UrssafPeriod } from "../urssaf/urssaf.types";

export interface AvailableInput {
  accountsTotal: number;
  caissesSetUp: boolean;
  envelopeBalances: Record<string, number>;
  reserveEnvelopeId: string | null;
  taxesDue: number;
}

export interface AvailableMoney {
  accountsTotal: number;
  reserved: number;
  allocated: number;
  available: number;
}

export type DeadlineKind = "urssaf" | "ir" | "cfe" | "bascule" | "subscription";

export interface Deadline {
  id: string;
  kind: DeadlineKind;
  date: string;
  title: string;
  detail: string;
  amount: number | null;
  overdue: boolean;
}

export interface DeadlinesInput {
  today: string;
  horizonDays: number;
  urssafPeriods: UrssafPeriod[];
  paid: PaidFlags;
  irYears: Array<{ year: number; amount: number }>;
  versementLiberatoire: boolean;
  keyDates: KeyDate[];
  subscriptionChanges: UpcomingChange[];
  creationDate?: string;
}
