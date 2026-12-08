import type { ExitYear } from "../../../domain/exit/exit.types";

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
