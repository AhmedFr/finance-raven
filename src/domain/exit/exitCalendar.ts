import type { ExitBasis, ExitCalendar, ExitCalendarInput, ExitStatusKind, ExitYear } from "./exit.types";
import { yearOf } from "../dates/dates";
import { capKindOfProfile } from "./yearFigures";
import { capRuleFor } from "./capRule";
import { buildKeyDates } from "./keyDates";
import { yearFigures } from "./yearFigures";
import { calendarEndYear } from "./calendarRange";
import { ratioOf } from "./ratio";

interface Walk {
  prevOver: boolean;
  prevBasis: ExitBasis;
  exited: boolean;
}

function buildYear(input: ExitCalendarInput, year: number, walk: Walk): ExitYear {
  const f = yearFigures(input, year);
  const kinds = f.kinds.length ? f.kinds : [capKindOfProfile(input.profile)];
  const cap = capRuleFor(year, input.profile, kinds);
  const caTotal = f.caReal + f.caPlanned + f.caProjected;
  const exceeds = (total: number, services: number) =>
    total > cap.globalCap || (cap.servicesCap !== null && services > cap.servicesCap);
  const over = exceeds(caTotal, f.servicesAll);
  const realOver = exceeds(f.caReal, f.servicesReal);
  const hasForecast = f.caPlanned + f.caProjected > 0;
  const basis: ExitBasis = over ? (realOver ? "real" : "projected") : hasForecast ? "projected" : "real";
  let status: ExitStatusKind = "no_risk";
  let exitDate: string | null = null;
  if (walk.exited) status = "out_of_micro";
  else if (over && walk.prevOver) {
    status = "exit_required";
    exitDate = `${year + 1}-01-01`;
  } else if (over) status = "first_year_over";
  return {
    year, caReal: f.caReal, caPlanned: f.caPlanned, caProjected: f.caProjected, caTotal, caServices: f.servicesAll,
    cap, ratio: ratioOf(caTotal, f.servicesAll, cap), over, basis, status, exitDate,
  };
}

export function buildExitCalendar(input: ExitCalendarInput): ExitCalendar {
  const first = yearOf(input.profile.creationDate);
  const walk: Walk = { prevOver: false, prevBasis: "real", exited: false };
  const years: ExitYear[] = [];
  let exitBasis: ExitBasis | null = null;
  const last = calendarEndYear(first, input.today);
  for (let year = first; year <= last; year += 1) {
    const y = buildYear(input, year, walk);
    if (y.status === "exit_required") {
      exitBasis = y.basis === "real" && walk.prevBasis === "real" ? "real" : "projected";
      walk.exited = true;
    }
    walk.prevOver = y.over;
    walk.prevBasis = y.basis;
    years.push(y);
  }
  const exitDate = years.find((y) => y.exitDate)?.exitDate ?? null;
  return { years, exitDate, exitBasis, keyDates: buildKeyDates(input, years) };
}
