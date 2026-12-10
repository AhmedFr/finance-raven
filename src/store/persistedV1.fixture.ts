import type { AppState } from "./appStore.types";

export type PersistedV1State = Omit<AppState, "bascule" | "expenses" | "caisses" | "patrimoine" | "budget" | "control" | "guide">;

export const PERSISTED_V1: PersistedV1State = {
  onboarded: true,
  profile: {
    activity: "bnc_ssi",
    creationDate: "2025-04-01",
    urssafFrequency: "trimestrielle",
    acre: true,
    versementLiberatoire: false,
    fiscalParts: 2,
    otherIncomeByYear: { "2025": 8000, "2026": 12000 },
    monthlyBudget: 2100,
    cfePerYear: 450,
    fxToEur: { USD: 0.86, GBP: 1.16, CHF: 1.06 },
    rateOverrides: { cfpRate: 0.002 },
  },
  sources: [
    { id: "src-1", name: "Acme Inc.", currency: "USD", zone: "HORS_UE" },
    { id: "src-2", name: "Studio Nord", currency: "EUR", zone: "FR" },
  ],
  entries: [
    {
      id: "ent-1", date: "2026-02-05", sourceId: "src-1", label: "Mission février", amount: 3000,
      currency: "USD", eurReceived: 2610, status: "recu", zone: "HORS_UE",
    },
    {
      id: "ent-2", date: "2026-03-18", sourceId: "src-2", label: "Atelier", amount: 1200,
      currency: "EUR", eurReceived: 1200, status: "recu", zone: "FR",
    },
    {
      id: "ent-3", date: "2026-12-05", sourceId: "src-1", label: "Mission décembre", amount: 3000,
      currency: "USD", eurReceived: null, status: "prevu", zone: "HORS_UE",
    },
  ],
  paid: { urssaf: { "m1": true }, ir: { "2025": false }, cfe: { "2025": true } },
  ui: { year: 2026 },
  lastExportAt: "2026-06-01T09:00:00.000Z",
};
