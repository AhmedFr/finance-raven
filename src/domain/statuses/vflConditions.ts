import { yearOf } from "../dates/dates";
import { vflDeadlineIso } from "../tax/tax";
import { VFL_OPTION_THRESHOLD, VFL_THRESHOLD_YEAR } from "./vflRules.constants";

export interface VflConditions {
  threshold: number;
  thresholdIsForYear: boolean;
  referenceYear: number;
  deadline: string;
  atCreation: boolean;
  passed: boolean;
}

interface VflConditionsInput {
  year: number;
  parts: number;
  creationDate: string;
  today: string;
}

export function vflConditions({ year, parts, creationDate, today }: VflConditionsInput): VflConditions {
  const creationDeadline = vflDeadlineIso(creationDate);
  const previousSeptember = `${year - 1}-09-30`;
  const atCreation = year <= yearOf(creationDate) || creationDeadline >= previousSeptember;
  const deadline = atCreation ? creationDeadline : previousSeptember;
  return {
    threshold: VFL_OPTION_THRESHOLD.value * parts,
    thresholdIsForYear: year === VFL_THRESHOLD_YEAR,
    referenceYear: year - 2,
    deadline,
    atCreation,
    passed: deadline < today,
  };
}
