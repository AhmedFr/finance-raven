import type { ActivityType } from "../model.types";

export interface SasuContributions {
  employer: number;
  employee: number;
  netBeforeTax: number;
  netTaxable: number;
}

export interface SocialModel {
  tnsCotisations(totalRemuneration: number, activity: ActivityType): number;
  sasuContributions(grossAnnual: number): SasuContributions;
}
