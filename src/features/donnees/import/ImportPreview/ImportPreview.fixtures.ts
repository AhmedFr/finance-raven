import type { ImportPlan } from "../../../../domain/statements/statements.types";

const row = (date: string, amount: number, rawLabel: string) => ({ date, amount, currency: "EUR" as const, rawLabel, counterparty: null, balanceAfter: null });

export const PLAN_FIXTURE: ImportPlan = {
  statement: {
    id: "s", accountId: "a", readerId: "wise", fileName: "wise.csv", sha256: "x", periodStart: "2026-11-03", periodEnd: "2026-11-25",
    importedAt: "2026-12-10T10:00:00Z", transactionCount: 3, hasFile: false,
  },
  candidates: [
    { row: row("2026-11-03", -8, "Hébergement web"), fingerprint: "f1", duplicate: false },
    { row: row("2026-11-06", 3000, "Client Nord"), fingerprint: "f2", duplicate: false },
    { row: row("2026-11-12", -1500, "Compte courant perso"), fingerprint: "f3", duplicate: true },
  ],
  newTransactions: [],
  duplicateCount: 1,
  transferLinks: [],
  transferCount: 1,
  balances: [{ id: "b", accountId: "a", statementId: "s", date: "2026-11-25", amount: 1987.5, source: "releve" }],
};
