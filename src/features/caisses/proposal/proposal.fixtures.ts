import type { CaissesData, Envelope } from "../../../domain/caisses";
import type { Account } from "../../../domain/statements/statements.types";

const env = (id: string, label: string, priority: number, kind: Envelope["kind"], goal: number | null, accountId: string | null): Envelope => ({
  id, label, priority, kind, goal, targetDate: null, accountId,
});

export const ENVELOPES: Envelope[] = [
  env("res", "Réserve fiscale", 0, "reserve_fiscale", null, "livret"),
  env("vie", "Vie courante", 1, "vie_courante", null, "perso"),
  env("pre", "Précaution", 2, "epargne", 500, "livret"),
  env("pro", "Projets", 3, "epargne", null, "livret"),
  env("imm", "Achat immobilier", 4, "epargne", null, "livret"),
];

export const CAISSES: CaissesData = {
  setupAt: "2026-11-01",
  trackFrom: "2026-11-01",
  envelopes: ENVELOPES,
  allocations: [],
  dismissed: [],
  rule: {
    steps: [
      { kind: "percent_of_gross", envelopeId: "res", percent: 25 },
      { kind: "fixed", envelopeId: "vie", amount: 1000 },
      {
        kind: "remainder",
        shares: [
          { envelopeId: "pre", percent: 60, capAtGoal: true },
          { envelopeId: "pro", percent: 40, capAtGoal: false },
          { envelopeId: "imm", percent: 0, capAtGoal: true },
        ],
      },
    ],
  },
};

export const ACCOUNTS: Account[] = [
  { id: "wise", bank: "Wise", label: "Wise", currency: "EUR", scope: "pro", kind: "courant", openingBalance: null },
  { id: "livret", bank: "Banque", label: "Livret", currency: "EUR", scope: "perso", kind: "epargne", openingBalance: null },
  { id: "perso", bank: "Banque", label: "Compte perso", currency: "EUR", scope: "perso", kind: "courant", openingBalance: null },
];
