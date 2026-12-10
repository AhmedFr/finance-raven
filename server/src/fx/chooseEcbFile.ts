import { DAY_MS, ECB_FILES, ECB_STALE_DAYS } from "./fx.constants";

export type EcbFileName = (typeof ECB_FILES)[keyof typeof ECB_FILES];

export function chooseEcbFile(latest: string | null, now: Date): EcbFileName {
  if (latest === null) return ECB_FILES.hist;
  const ageDays = (now.getTime() - Date.parse(`${latest}T00:00:00Z`)) / DAY_MS;
  return ageDays > ECB_STALE_DAYS ? ECB_FILES.recent : ECB_FILES.daily;
}
