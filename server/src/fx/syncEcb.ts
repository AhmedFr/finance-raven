import { ECB_CURRENCIES, parseEcbXml } from "../shared";
import type { AppDeps } from "../app.types";
import { chooseEcbFile } from "./chooseEcbFile";
import { fetchEcbXml } from "./ecbClient";
import type { FetchImpl } from "./ecbClient";
import { insertRates, latestRateDate } from "./ecbRepository";

export interface SyncOptions {
  fetchImpl?: FetchImpl;
  log?: (line: string) => void;
}

export async function syncEcbRates(deps: AppDeps, options: SyncOptions = {}): Promise<number> {
  const log = options.log ?? ((line: string) => console.log(line));
  const fetchImpl = options.fetchImpl ?? fetch;
  let file = "unknown";
  try {
    file = chooseEcbFile(await latestRateDate(deps.db), deps.now());
    const xml = await fetchEcbXml(fetchImpl, `${deps.config.ecbBaseUrl}/${file}`);
    const wanted = new Set<string>(ECB_CURRENCIES);
    const rates = parseEcbXml(xml).filter((r) => wanted.has(r.currency));
    const inserted = await insertRates(deps.db, rates);
    log(JSON.stringify({ level: "info", message: "ecb sync", file, parsed: rates.length, inserted }));
    return inserted;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log(JSON.stringify({ level: "error", message: "ecb sync failed", file, error: message }));
    return 0;
  }
}
