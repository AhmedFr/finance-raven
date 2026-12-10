import type { Source } from "../../../../domain/model.types";
import type { EntryDraft } from "../../../../domain/reconciliation/reconciliation.types";

export const SOURCES_FIXTURE: Source[] = [
  { id: "s1", name: "Client Nord", currency: "EUR", zone: "FR" },
  { id: "s2", name: "Acme Inc.", currency: "USD", zone: "HORS_UE" },
];
export const DRAFT_FIXTURE: EntryDraft = {
  date: "2026-11-06", sourceId: "s1", label: "Client Nord", amount: 3000, currency: "EUR", eurReceived: null, status: "recu", zone: "FR",
};
