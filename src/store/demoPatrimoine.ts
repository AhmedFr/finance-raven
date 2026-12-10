import type { PatrimoineData } from "../domain/assets/assets.types";
import { fromMonthIndex, monthIndex, parseIso, toIso } from "../domain/dates/dates";

export function buildDemoPatrimoine(today: string): PatrimoineData {
  const { y, m } = parseIso(today);
  const sixAgo = fromMonthIndex(monthIndex(y, m) - 6);
  return {
    assets: [
      {
        id: "demo-asset-appartement", label: "Appartement", kind: "immobilier",
        valueHistory: [
          { id: "demo-asset-appartement-1", date: toIso(y - 1, 1, 1), amount: 180000 },
          { id: "demo-asset-appartement-2", date: toIso(y, 1, 1), amount: 185000 },
        ],
      },
      {
        id: "demo-asset-assurance-vie", label: "Assurance vie", kind: "placement",
        valueHistory: [
          { id: "demo-asset-assurance-vie-1", date: toIso(sixAgo.y, sixAgo.m, 1), amount: 12000 },
          { id: "demo-asset-assurance-vie-2", date: toIso(y, m, 1), amount: 13500 },
        ],
      },
    ],
  };
}
