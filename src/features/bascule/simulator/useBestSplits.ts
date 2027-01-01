import { useEffect, useState } from "react";
import type { BestSplit, SimulationInput, SplitOption, StatusEngine } from "../../../domain/statuses/statuses.types";

const DELAY_MS = 150;

export type BestSplits = Partial<Record<SplitOption, BestSplit>>;

const searchKey = (input: SimulationInput): string =>
  JSON.stringify({ ...input, salaryShare: 0, dividendShare: 0, microTax: "bareme", vflRate: 0 } satisfies SimulationInput);

export function useBestSplits(engine: StatusEngine | null, input: SimulationInput): BestSplits {
  const key = searchKey(input);
  const [found, setFound] = useState<{ key: string; splits: BestSplits }>({ key: "", splits: {} });

  useEffect(() => {
    if (!engine) return undefined;
    const searched = JSON.parse(key) as SimulationInput;
    let timer: ReturnType<typeof setTimeout>;
    const search = (options: SplitOption[], splits: BestSplits) => {
      const [option, ...rest] = options;
      if (!option) return;
      timer = setTimeout(() => {
        const next = { ...splits, [option]: engine.bestSplit(option, searched) };
        setFound({ key, splits: next });
        search(rest, next);
      }, DELAY_MS);
    };
    search(["eurl_is", "sasu_is"], {});
    return () => clearTimeout(timer);
  }, [engine, key]);

  return found.key === key ? found.splits : {};
}
