import type { Activity, Entry, Profile, Source, Tone } from "../model.types";
import type { ProjectedReceipt } from "../projection/projection.types";

export type CapKind = "services" | "vente" | "mixed";
export type ExitStatusKind = "no_risk" | "first_year_over" | "exit_required" | "out_of_micro";
export type ExitBasis = "real" | "projected";

export interface CapRule {
  kind: CapKind;
  globalCap: number;
  servicesCap: number | null;
}

export interface ExitYear {
  year: number;
  caReal: number;
  caPlanned: number;
  caProjected: number;
  caTotal: number;
  caServices: number;
  cap: CapRule;
  ratio: number;
  over: boolean;
  basis: ExitBasis;
  status: ExitStatusKind;
  exitDate: string | null;
}

export type KeyDateKind = "tva_base" | "tva_majore" | "vfl_option" | "cfe" | "accountant" | "micro_exit";

export interface KeyDate {
  id: string;
  kind: KeyDateKind;
  date: string | null;
  title: string;
  detail: string;
  tone: Tone;
}

export interface ExitCalendar {
  years: ExitYear[];
  exitDate: string | null;
  exitBasis: ExitBasis | null;
  keyDates: KeyDate[];
}

export interface ExitCalendarInput {
  profile: Profile;
  sources: Source[];
  entries: Entry[];
  activities: Activity[];
  receipts: ProjectedReceipt[];
  accountantMeetingDate: string | null;
  today: string;
}
