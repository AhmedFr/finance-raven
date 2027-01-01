import type { ExitYear } from "../../../domain/exit/exit.types";
import { FX_CASES } from "../../../domain/fx/quotes.constants";
import type { BasculeCase } from "../useBasculeModel.types";

export function makeExitYear(overrides: Partial<ExitYear> = {}): ExitYear {
  return {
    year: 2027,
    caReal: 12_000,
    caPlanned: 3_000,
    caProjected: 0,
    caTotal: 15_000,
    caServices: 15_000,
    cap: { kind: "services", globalCap: 77_700, servicesCap: null },
    ratio: 0.19,
    over: false,
    basis: "real",
    status: "no_risk",
    exitDate: null,
    ...overrides,
  };
}

export function makeFxCases(exits: [string | null, string | null, string | null]): BasculeCase[] {
  return FX_CASES.map(({ id, factor }, i) => ({
    id,
    factor,
    calendar: {
      years: [2027, 2028].map((year) => makeExitYear({ year, caTotal: Math.round(60_000 * factor) })),
      exitDate: exits[i],
      exitBasis: exits[i] ? "projected" : null,
      keyDates: [],
    },
  }));
}
