import { ECB_CURRENCIES } from "../../domain/fx/fx.constants";
import type { Entry, ForeignCurrency } from "../../domain/model.types";
import type { ProjectedReceipt } from "../../domain/projection/projection.types";

export function foreignCurrenciesAhead(entries: Entry[], receipts: ProjectedReceipt[]): ForeignCurrency[] {
  const present = new Set([
    ...entries.filter((e) => e.status === "prevu" && e.eurReceived === null).map((e) => e.currency),
    ...receipts.map((r) => r.currency),
  ]);
  return ECB_CURRENCIES.filter((currency) => present.has(currency));
}
