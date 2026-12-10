export const PUSH_SINK_BODY_LIMIT = 64 * 1024;
const KEPT_HEADERS = ["content-encoding", "ttl", "crypto-key", "content-type", "content-length"];

export function sinkRecordHeaders(headers: Headers): Record<string, string> {
  return Object.fromEntries([...headers.entries()].filter(([name]) => KEPT_HEADERS.includes(name)));
}
