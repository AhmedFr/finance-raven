import { normalizeLabel } from "../statements/normalizeLabel";
import type { Transaction } from "../statements/statements.types";

export const matchText = (tx: Pick<Transaction, "rawLabel" | "counterparty">): string =>
  normalizeLabel(`${tx.rawLabel} ${tx.counterparty ?? ""}`);
