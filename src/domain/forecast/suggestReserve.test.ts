import { describe, expect, it } from "vitest";
import { makeProfile } from "../testing/fixtures";
import { buildForecast } from "./buildForecast";
import { suggestReserve } from "./suggestReserve";
import { forecastInput, monthlyProjection } from "./testing";

const forecast = (versementLiberatoire: boolean) =>
  buildForecast(
    forecastInput({ profile: makeProfile({ versementLiberatoire }), projections: [monthlyProjection(8000)] }),
  );

describe("suggestReserve", () => {
  it("has nothing to suggest for a year without revenue", () => {
    expect(suggestReserve(forecast(false), 2030)).toBeNull();
  });

  it("uses the barème income tax without the option and the flat rate with it", () => {
    const bareme = suggestReserve(forecast(false), 2027)!;
    const vfl = suggestReserve(forecast(true), 2027)!;
    expect(bareme.incomeTax).toBeCloseTo(forecast(false).ledger.yearStats(2027).irBareme, 6);
    expect(vfl.incomeTax).toBeCloseTo((vfl.revenue.total * 2.2) / 100, 6);
    expect(bareme.incomeTax).not.toBeCloseTo(vfl.incomeTax, 0);
  });

  it("covers the total once rounded up, without exceeding it by a whole point", () => {
    const s = suggestReserve(forecast(false), 2027)!;
    expect(s.total).toBeCloseTo(s.social + s.cfp + s.incomeTax, 6);
    expect((s.revenue.total * s.percent) / 100).toBeGreaterThanOrEqual(s.total);
    expect(s.percent - s.exactPercent).toBeLessThan(1);
  });
});
