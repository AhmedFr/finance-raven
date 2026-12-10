export const ECB_FILES = {
  hist: "eurofxref-hist.xml",
  recent: "eurofxref-hist-90d.xml",
  daily: "eurofxref-daily.xml",
} as const;

export const ECB_STALE_DAYS = 4;
export const ECB_RECENT_WINDOW_DAYS = 85;
export const ECB_FETCH_TIMEOUT_MS = 20_000;
export const ECB_SYNC_INTERVAL_MS = 6 * 60 * 60 * 1000;
export const ECB_INSERT_CHUNK = 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;
