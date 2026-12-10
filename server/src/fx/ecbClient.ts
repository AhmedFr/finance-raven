import { ECB_FETCH_TIMEOUT_MS } from "./fx.constants";

export type FetchImpl = typeof fetch;

export async function fetchEcbXml(fetchImpl: FetchImpl, url: string, timeoutMs = ECB_FETCH_TIMEOUT_MS): Promise<string> {
  const response = await fetchImpl(url, { signal: AbortSignal.timeout(timeoutMs) });
  if (!response.ok) throw new Error(`ECB answered ${response.status}`);
  return response.text();
}
