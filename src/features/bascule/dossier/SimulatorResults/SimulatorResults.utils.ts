import type { Assumption, StatusResult } from "../../../../domain/statuses/statuses.types";

export function uniqueAssumptions(results: StatusResult[]): Assumption[] {
  const seen = new Map<string, Assumption>();
  for (const r of results) for (const a of r.assumptions) if (!seen.has(a.id)) seen.set(a.id, a);
  return [...seen.values()];
}
