import type { BasculeData } from "../domain/model.types";
import { parseIso, toIso } from "../domain/dates/dates";
import { defaultBascule } from "./defaults";

export function buildDemoBascule(today: string): BasculeData {
  const { y: year, m: month } = parseIso(today);
  const next = year + 1;
  return {
    ...defaultBascule(),
    activities: [
      {
        id: "demo-activity-web", label: "Développement web", nature: "bnc", status: "declaree",
        sourceIds: ["demo-acme", "demo-studio"], invoiceMentions: [], insurance: null, notes: "",
      },
      {
        id: "demo-activity-training", label: "Formation", nature: "bnc", status: "declaree",
        sourceIds: ["demo-lumen"], invoiceMentions: [], insurance: null, notes: "",
      },
      {
        id: "demo-activity-rental", label: "Location de matériel", nature: "bic_location", status: "idee",
        sourceIds: [], invoiceMentions: [], insurance: "Assurance du matériel loué", notes: "",
      },
    ],
    projections: [
      {
        sourceId: "demo-acme", lagMonths: 1,
        segments: [
          { id: "demo-seg-acme-1", from: toIso(year, month, 1), to: toIso(next, 2, 10), monthlyAmount: 5200, currency: "USD" },
          { id: "demo-seg-acme-2", from: toIso(next, 2, 11), to: null, monthlyAmount: 7800, currency: "USD" },
        ],
      },
      {
        sourceId: "demo-studio", lagMonths: 0,
        segments: [{ id: "demo-seg-studio-1", from: toIso(next, 1, 1), to: null, monthlyAmount: 1500, currency: "EUR" }],
      },
    ],
    charges: [{ id: "demo-charge-software", year, label: "Logiciels", amount: 600 }],
    accountantMeetingDate: toIso(next, 3, 20),
  };
}
