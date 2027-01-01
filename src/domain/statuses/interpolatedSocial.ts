import type { ActivityType } from "../model.types";
import type { SasuContributions, SocialModel } from "./social.types";

const PASS = 48060;
const LATTICE = [0, 0.115, 0.3, 0.6, 1, 1.4, 2, 3, 4, 5.3, 8, 12, 20, 40, 100].map((k) => Math.round(k * PASS));

export interface InterpolatedSocial {
  estimate: SocialModel;
  exact: SocialModel;
}

function createCurve(sample: (x: number) => number[]) {
  const xs: number[] = [];
  const ys: number[][] = [];
  const indexFrom = (x: number) => {
    let low = 0;
    let high = xs.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (xs[middle] < x) low = middle + 1;
      else high = middle;
    }
    return low;
  };
  const add = (x: number): number[] => {
    const i = indexFrom(x);
    if (xs[i] === x) return ys[i];
    const y = sample(x);
    xs.splice(i, 0, x);
    ys.splice(i, 0, y);
    return y;
  };
  const at = (x: number): number[] => {
    const upper = LATTICE.findIndex((knot) => knot >= x);
    if (upper <= 0) return add(upper === 0 ? LATTICE[0] : Math.round(x));
    add(LATTICE[upper - 1]);
    add(LATTICE[upper]);
    const i = indexFrom(x);
    if (xs[i] === x) return ys[i];
    const ratio = (x - xs[i - 1]) / (xs[i] - xs[i - 1]);
    return ys[i - 1].map((y, k) => y + (ys[i][k] - y) * ratio);
  };
  return { add, at };
}

const toSasu = ([employer, employee, netBeforeTax, netTaxable]: number[]): SasuContributions => ({
  employer, employee, netBeforeTax, netTaxable,
});

function build(real: SocialModel): InterpolatedSocial {
  const tns = new Map<ActivityType, ReturnType<typeof createCurve>>();
  const tnsCurve = (activity: ActivityType) => {
    const existing = tns.get(activity);
    if (existing) return existing;
    const created = createCurve((x) => [real.tnsCotisations(x, activity)]);
    tns.set(activity, created);
    return created;
  };
  const sasu = createCurve((x) => {
    const c = real.sasuContributions(x);
    return [c.employer, c.employee, c.netBeforeTax, c.netTaxable];
  });
  return {
    estimate: {
      tnsCotisations: (total, activity) => tnsCurve(activity).at(total)[0],
      sasuContributions: (gross) => toSasu(sasu.at(gross)),
    },
    exact: {
      tnsCotisations: (total, activity) => tnsCurve(activity).add(Math.round(total))[0],
      sasuContributions: (gross) => toSasu(sasu.add(Math.round(gross))),
    },
  };
}

const cache = new WeakMap<SocialModel, InterpolatedSocial>();

export function interpolatedSocial(real: SocialModel): InterpolatedSocial {
  const existing = cache.get(real);
  if (existing) return existing;
  const created = build(real);
  cache.set(real, created);
  return created;
}
