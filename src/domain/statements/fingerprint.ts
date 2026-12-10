import type { ImportCandidate, ParsedRow, Transaction } from "./statements.types";
import { FINGERPRINT_LENGTH } from "./statements.constants";
import { normalizeLabel } from "./normalizeLabel";
import { sha256Hex } from "./sha256";

const utf8 = (text: string) => new TextEncoder().encode(text);

export function fingerprintRows(accountId: string, rows: ParsedRow[]): string[] {
  const ranks = new Map<string, number>();
  return rows.map((row) => {
    const cents = Math.round(row.amount * 100);
    const label = normalizeLabel(row.rawLabel);
    const groupKey = `${row.date}|${cents}|${label}`;
    const rank = ranks.get(groupKey) ?? 0;
    ranks.set(groupKey, rank + 1);
    return sha256Hex(utf8(`${accountId}|${groupKey}|${rank}`)).slice(0, FINGERPRINT_LENGTH);
  });
}

export function markDuplicates(accountId: string, rows: ParsedRow[], existing: Transaction[]): ImportCandidate[] {
  const known = new Set(existing.filter((t) => t.accountId === accountId).map((t) => t.fingerprint));
  const fingerprints = fingerprintRows(accountId, rows);
  return rows.map((row, i) => ({ row, fingerprint: fingerprints[i], duplicate: known.has(fingerprints[i]) }));
}
