import type { RateLookup } from "../../../../domain/fx/rates.types";
import type { Account, ReaderId, Transaction } from "../../../../domain/statements/statements.types";
import { planImport } from "../../../../domain/statements";
import type { GroupChoice, ImportGroup, LoadedFile, PlannedGroup } from "./importFlow.types";

export interface BuildPlansInput {
  groups: ImportGroup[];
  choices: GroupChoice[];
  bank: string;
  readerId: ReaderId;
  accounts: Account[];
  existing: Transaction[];
  file: LoadedFile;
  rates: RateLookup;
  importedAt: string;
  newId: () => string;
}

export function accountForChoice(choice: GroupChoice, group: ImportGroup, bank: string, accounts: Account[]): { account: Account; isNew: boolean } | null {
  if (choice.mode === "existing") {
    const account = accounts.find((a) => a.id === choice.accountId);
    return account ? { account, isNew: false } : null;
  }
  const account: Account = {
    id: choice.newId, bank, label: choice.label.trim() || `${bank} ${group.currency}`, currency: group.currency,
    scope: choice.scope, kind: "courant", openingBalance: null,
  };
  return { account, isNew: true };
}

export function buildPlans(input: BuildPlansInput): PlannedGroup[] {
  const planned: PlannedGroup[] = [];
  let existing = input.existing;
  input.groups.forEach((group, i) => {
    const choice = input.choices[i];
    const target = choice ? accountForChoice(choice, group, input.bank, input.accounts) : null;
    if (!target) return;
    const plan = planImport({
      account: target.account, rows: group.rows, endBalance: group.endBalance, fileName: input.file.name,
      sha256: input.file.sha256, readerId: input.readerId, existing, rates: input.rates,
      importedAt: input.importedAt, newId: input.newId,
    });
    existing = [...existing, ...plan.newTransactions];
    planned.push({ group, account: target.account, isNew: target.isNew, plan });
  });
  return planned;
}
