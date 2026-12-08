import type { Profile } from "../model.types";
import type { ExitCalendarInput } from "./exit.types";
import { eurOf } from "../ledger/ledger";
import { fromMonthIndex, yearOf } from "../dates/dates";
import { capKindOfNature, natureOfSource } from "../activities/activities";

export interface YearFigures {
  caReal: number;
  caPlanned: number;
  caProjected: number;
  servicesReal: number;
  servicesAll: number;
  kinds: Array<"services" | "vente">;
}

export function yearFigures(input: ExitCalendarInput, year: number): YearFigures {
  const { profile, activities, entries, receipts } = input;
  const f: YearFigures = { caReal: 0, caPlanned: 0, caProjected: 0, servicesReal: 0, servicesAll: 0, kinds: [] };
  const add = (sourceId: string, eur: number, bucket: "caReal" | "caPlanned" | "caProjected") => {
    const kind = capKindOfNature(natureOfSource(sourceId, activities, profile));
    f[bucket] += eur;
    if (!f.kinds.includes(kind)) f.kinds.push(kind);
    if (kind === "services") {
      f.servicesAll += eur;
      if (bucket === "caReal") f.servicesReal += eur;
    }
  };
  for (const e of entries) {
    if (yearOf(e.date) === year) add(e.sourceId, eurOf(e, profile), e.status === "recu" ? "caReal" : "caPlanned");
  }
  for (const r of receipts) {
    if (fromMonthIndex(r.receiptMonthIndex).y === year) add(r.sourceId, r.eur, "caProjected");
  }
  return f;
}

export const capKindOfProfile = (profile: Profile): "services" | "vente" =>
  profile.activity === "bic_vente" ? "vente" : "services";
