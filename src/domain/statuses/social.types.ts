export interface SasuContributions {
  employer: number;
  employee: number;
  netBeforeTax: number;
  netTaxable: number;
}

export interface SocialModel {
  tnsCotisations(totalRemuneration: number): number;
  sasuContributions(grossAnnual: number): SasuContributions;
}
