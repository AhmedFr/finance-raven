export const TODAY = new Date("2026-12-15T10:00:00");
export const LATER_TODAY = new Date("2027-01-15T10:00:00");

export const ASSET = {
  label: "Voiture test",
  kind: "Véhicule",
  firstAmount: 8000,
  firstDate: "2026-12-01",
  secondAmount: 7500,
  secondDate: "2026-12-10",
} as const;

export const PATRIMOINE_TEXTS = {
  addAsset: "Ajouter un bien",
  drawerTitle: "Bien",
  nameField: "Nom",
  kindField: "Type",
  valueField: "Valeur (€)",
  valueDateField: "Date de la valeur",
  save: "Enregistrer",
  addValueDate: "Date",
  addValueAmount: "Montant (€)",
  addValue: "Ajouter",
  deleteAsset: "Supprimer le bien",
  assetAdded: "Bien ajouté",
  valueSaved: "Valeur enregistrée",
  assetDeleted: "Bien supprimé",
  emptyAssets: "Aucun bien enregistré.",
  seeNetWorth: "Voir le patrimoine",
  allDeadlines: "Toutes les échéances",
  manageAssets: "Gérer les biens",
  noDeadlines: "Aucune échéance dans les 60 prochains jours.",
  statementCheck: /relevés? de décembre 2026 manquants?/i,
  novemberStatementCheck: /relevés? de novembre 2026 manquants?/i,
} as const;

export const SCREEN_TITLES = {
  home: "finance-raven",
  patrimoine: "Patrimoine net",
  biens: "Biens",
  echeances: "Échéances",
} as const;

export const ID = {
  dashboardNetWorth: "dashboard-networth",
  accounts: "networth-accounts",
  assets: "networth-assets",
  debts: "networth-debts",
  taxes: "networth-taxes",
  total: "networth-total",
  patrimoineTotal: "patrimoine-total",
  patrimoineBreakdown: "patrimoine-breakdown",
  patrimoineCurve: "patrimoine-curve",
  assetCard: "asset-card",
  assetValue: "asset-value",
  deadlines: "dashboard-deadlines",
  deadlineItem: "deadline-item",
  available: "dashboard-available",
} as const;
