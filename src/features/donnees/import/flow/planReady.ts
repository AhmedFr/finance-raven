import type { RateLookup } from "../../../../domain/fx/rates.types";
import type { Account, Transaction } from "../../../../domain/statements/statements.types";
import { newId } from "../../../../lib/newId";
import type { ImportState, PlannedGroup } from "./importFlow.types";
import { groupByCurrency } from "./importGroups";
import { buildPlans } from "./importPlans";

type ReadyState = Extract<ImportState, { step: "ready" }>;

export function planReady(state: ReadyState, accounts: Account[], existing: Transaction[], rates: RateLookup): PlannedGroup[] {
  return buildPlans({
    groups: groupByCurrency(state.result), choices: state.choices, bank: state.result.bank, readerId: state.result.readerId,
    accounts, existing, file: state.file, rates, importedAt: state.importedAt, newId,
  });
}
