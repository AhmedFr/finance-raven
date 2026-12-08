import type { Activity, Entry, Profile, ProjectionSegment } from "../model.types";

export function makeProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    activity: "bnc_ssi",
    creationDate: "2026-09-15",
    urssafFrequency: "mensuelle",
    acre: false,
    versementLiberatoire: false,
    fiscalParts: 1,
    otherIncomeByYear: {},
    monthlyBudget: 1700,
    cfePerYear: 500,
    fxToEur: { USD: 0.87, GBP: 1.17, CHF: 1.07 },
    rateOverrides: {},
    ...overrides,
  };
}

let seq = 0;
export function makeEntry(overrides: Partial<Entry> = {}): Entry {
  seq += 1;
  return {
    id: `e${seq}`,
    date: "2026-10-05",
    sourceId: "s1",
    label: "",
    amount: 1000,
    currency: "EUR",
    eurReceived: null,
    status: "recu",
    zone: "HORS_UE",
    ...overrides,
  };
}

let activitySeq = 0;
export function makeActivity(overrides: Partial<Activity> = {}): Activity {
  activitySeq += 1;
  return {
    id: `a${activitySeq}`,
    label: "Activité",
    nature: "bnc",
    status: "declaree",
    sourceIds: [],
    invoiceMentions: [],
    insurance: null,
    notes: "",
    ...overrides,
  };
}

let segmentSeq = 0;
export function makeSegment(overrides: Partial<ProjectionSegment> = {}): ProjectionSegment {
  segmentSeq += 1;
  return {
    id: `seg${segmentSeq}`,
    from: "2026-10-01",
    to: null,
    monthlyAmount: 1000,
    currency: "EUR",
    ...overrides,
  };
}
