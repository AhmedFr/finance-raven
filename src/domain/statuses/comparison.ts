import type { MicroTax, StatusResult } from "./statuses.types";

export type ChoiceId = "micro_bareme" | "micro_vfl" | "ei_reel" | "eurl_is" | "sasu_is";

export const CHOICE_IDS: ChoiceId[] = ["micro_bareme", "micro_vfl", "ei_reel", "eurl_is", "sasu_is"];

export interface ComparisonRow {
  id: ChoiceId;
  result: StatusResult | null;
  netPerYear: number | null;
  netPerMonth: number | null;
  difference: number | null;
  reference: boolean;
  impossible: boolean;
  conditional: boolean;
  tooLate: boolean;
  best: boolean;
}

interface ComparisonInput {
  results: Partial<Record<ChoiceId, StatusResult>>;
  currentMicro: MicroTax;
  outOfMicro: boolean;
  vflDeadlinePassed: boolean;
}

export function buildComparison({ results, currentMicro, outOfMicro, vflDeadlinePassed }: ComparisonInput): ComparisonRow[] {
  const referenceId: ChoiceId = currentMicro === "vfl" ? "micro_vfl" : "micro_bareme";
  const reference = results[referenceId]?.netInPocket.mid ?? null;
  const rows = CHOICE_IDS.map((id): ComparisonRow => {
    const result = results[id] ?? null;
    const net = result ? result.netInPocket.mid : null;
    const impossible = outOfMicro && (id === "micro_bareme" || id === "micro_vfl");
    const optionMissing = id === "micro_vfl" && currentMicro !== "vfl";
    return {
      id,
      result,
      netPerYear: net,
      netPerMonth: net === null ? null : Math.round(net / 12),
      difference: net === null || reference === null ? null : net - reference,
      reference: id === referenceId,
      impossible,
      conditional: optionMissing && !vflDeadlinePassed,
      tooLate: optionMissing && vflDeadlinePassed && !impossible,
      best: false,
    };
  });
  const candidates = rows.filter((row) => !row.impossible && !row.tooLate);
  if (candidates.some((row) => row.netPerYear === null)) return rows;
  const top = candidates.reduce((a, b) => (b.netPerYear! > a.netPerYear! ? b : a));
  return rows.map((row) => (row === top ? { ...row, best: true } : row));
}
