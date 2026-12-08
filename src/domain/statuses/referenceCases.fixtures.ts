export const OFFICIAL_SIMULATOR_CASES = {
  microBnc: {
    url: "https://mon-entreprise.urssaf.fr/simulateurs/auto-entrepreneur",
    readOn: "2026-12-08",
    revenue: 50000,
    cotisations: 12904,
  },
  sasu: {
    url: "https://mon-entreprise.urssaf.fr/simulateurs/sasu",
    readOn: "2026-12-08",
    grossMonthly: 2828.13,
    employerMonthly: 1155.95,
    employeeMonthly: 616.12,
  },
  eurl: {
    url: "https://mon-entreprise.urssaf.fr/simulateurs/eurl",
    readOn: "2026-12-08",
    totalRemuneration: 34483,
    cotisations: 10483,
  },
};

export const PUBLISHED_RATE_CASES = {
  corporateTax: {
    url: "https://entreprendre.service-public.gouv.fr/vosdroits/F23575",
    readOn: "2026-12-08",
    profit: 100000,
    expected: 20750,
  },
  pfu: {
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2329",
    readOn: "2026-12-08",
    dividends: 10000,
    expected: 3140,
  },
  incomeTax: {
    url: "https://www.impots.gouv.fr/particulier/calculer-votre-impot-sur-le-revenu",
    readOn: "2026-12-08",
    taxable: 30000,
    parts: 1,
    expected: 2103.99,
  },
};
