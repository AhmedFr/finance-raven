import type { QuietHours } from "./notifications.types";

export function isQuietTime(quiet: QuietHours | null, time: string): boolean {
  if (!quiet || quiet.start === quiet.end) return false;
  if (quiet.start < quiet.end) return time >= quiet.start && time < quiet.end;
  return time >= quiet.start || time < quiet.end;
}
