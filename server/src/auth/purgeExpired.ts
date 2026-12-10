import type { AppDeps } from "../app.types";
import { purgeExpiredChallenges } from "./challenges";
import { purgeExpiredSessions } from "./sessions";

export async function purgeExpired(deps: AppDeps): Promise<void> {
  await purgeExpiredSessions(deps);
  await purgeExpiredChallenges(deps);
}
