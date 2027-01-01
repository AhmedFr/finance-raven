import { normalizeInput } from "./clampShare";
import { interpolatedSocial } from "./interpolatedSocial";
import { ASSUMPTION_SETS } from "./scenarios.constants";
import { definitionOf, resultOf } from "./simulate";
import type { SocialModel } from "./social.types";
import type { BestSplit, SimulationInput, SplitOption } from "./statuses.types";

const PERCENT = 100;
const MAX_EXACT_CHECKS = 12;
const TIE_EUR = 0.5;

interface Candidate {
  salary: number;
  dividend: number;
  net: number;
}

const beats = (a: Candidate, b: Candidate): boolean => {
  if (Math.abs(a.net - b.net) > TIE_EUR) return a.net > b.net;
  if (a.salary !== b.salary) return a.salary > b.salary;
  return a.dividend > b.dividend;
};

export function bestSplit(option: SplitOption, rawInput: SimulationInput, social: SocialModel): BestSplit {
  const input = normalizeInput(rawInput);
  const definition = definitionOf(option);
  const { estimate, exact } = interpolatedSocial(social);
  const central = ASSUMPTION_SETS[1];
  const netOf = (salary: number, dividend: number, model: SocialModel): Candidate => ({
    salary,
    dividend,
    net: definition.run({
      input: { ...input, salaryShare: salary / PERCENT, dividendShare: dividend / PERCENT },
      set: central,
      social: model,
    }).netInPocket,
  });

  const checked = new Map<string, Candidate>();
  for (let round = 0; round < MAX_EXACT_CHECKS; round += 1) {
    let leader: Candidate | null = null;
    for (let salary = 0; salary <= PERCENT; salary += 1) {
      for (let dividend = 0; dividend <= PERCENT; dividend += 1) {
        const candidate = checked.get(`${salary}:${dividend}`) ?? netOf(salary, dividend, estimate);
        if (!leader || beats(candidate, leader)) leader = candidate;
      }
    }
    const key = `${leader!.salary}:${leader!.dividend}`;
    if (checked.has(key)) break;
    checked.set(key, netOf(leader!.salary, leader!.dividend, exact));
  }

  const best = [...checked.values()].reduce((a, b) => (beats(b, a) ? b : a));
  const salaryShare = best.salary / PERCENT;
  const dividendShare = best.dividend / PERCENT;
  return { salaryShare, dividendShare, result: resultOf(definition, { ...input, salaryShare, dividendShare }, social) };
}
