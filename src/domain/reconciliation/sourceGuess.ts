import type { Source } from "../model.types";
import { normalizeLabel } from "../statements/normalizeLabel";
import type { Transaction } from "../statements/statements.types";

export const transactionText = (tx: Transaction): string => normalizeLabel(`${tx.counterparty ?? ""} ${tx.rawLabel}`);

export const mentionsSource = (tx: Transaction, source: Source | undefined): boolean => {
  if (!source) return false;
  const name = normalizeLabel(source.name);
  return name.length > 0 && transactionText(tx).includes(name);
};

export function guessSource(tx: Transaction, sources: Source[]): Source | null {
  const hits = sources.filter((s) => mentionsSource(tx, s));
  hits.sort((a, b) => b.name.length - a.name.length);
  return hits[0] ?? null;
}
