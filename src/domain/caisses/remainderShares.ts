import type { Envelope, RemainderShare } from "./caisses.types";
import { sortEnvelopes } from "./sortEnvelopes";
import { toCents } from "./cents";

export interface ShareGive {
  envelopeId: string;
  amount: number;
  capped: boolean;
}

const EPSILON = 1e-9;

const clampPercent = (p: number) => (Number.isFinite(p) ? Math.min(100, Math.max(0, p)) : 0);

function orderedShares(shares: RemainderShare[], envelopes: Envelope[]) {
  const rank = new Map(sortEnvelopes(envelopes).map((e, i) => [e.id, i]));
  return shares
    .map((share, index) => ({ share, index }))
    .filter((x) => rank.has(x.share.envelopeId))
    .sort((a, b) => (rank.get(a.share.envelopeId) ?? 0) - (rank.get(b.share.envelopeId) ?? 0) || a.index - b.index)
    .map((x) => x.share);
}

function baseAmounts(pool: number, percents: number[]): number[] {
  const sum = percents.reduce((s, p) => s + p, 0);
  const scale = sum > 100 ? 100 / sum : 1;
  const scaled = percents.map((p) => p * scale);
  const raws = scaled.map((p) => (pool * p) / 100);
  const bases = raws.map((r) => Math.floor(r + EPSILON));
  const total = Math.round((pool * scaled.reduce((s, p) => s + p, 0)) / 100);
  const extra = Math.min(scaled.length, Math.max(0, total - bases.reduce((s, b) => s + b, 0)));
  const order = raws
    .map((r, i) => ({ i, frac: r - bases[i] }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i)
    .slice(0, extra);
  for (const { i } of order) bases[i] += 1;
  return bases;
}

export function distributeRemainder(
  pool: number,
  shares: RemainderShare[],
  envelopes: Envelope[],
  balances: Record<string, number>,
  given: Record<string, number>,
): ShareGive[] {
  const ordered = orderedShares(shares, envelopes);
  const bases = baseAmounts(pool, ordered.map((s) => clampPercent(s.percent)));
  const byId = new Map(envelopes.map((e) => [e.id, e]));
  let carry = 0;
  return ordered.map((share, i) => {
    const want = bases[i] + carry;
    const goal = byId.get(share.envelopeId)?.goal ?? null;
    if (share.capAtGoal && goal !== null) {
      const room = Math.max(0, toCents(goal) - toCents(balances[share.envelopeId] ?? 0) - (given[share.envelopeId] ?? 0));
      const give = Math.min(want, room);
      carry = want - give;
      given[share.envelopeId] = (given[share.envelopeId] ?? 0) + give;
      return { envelopeId: share.envelopeId, amount: give, capped: give < want };
    }
    carry = 0;
    given[share.envelopeId] = (given[share.envelopeId] ?? 0) + want;
    return { envelopeId: share.envelopeId, amount: want, capped: false };
  });
}
