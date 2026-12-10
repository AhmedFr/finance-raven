import type { ReserveStatus } from "../../caisses/caisses.types";
import type { AlertItem, NotificationClock } from "../notifications.types";
import { formatEur } from "../../format/format";
import { isoWeekKey } from "../isoWeekKey";

export function reserveAlerts(reserve: ReserveStatus | null, clock: NotificationClock): AlertItem[] {
  if (!reserve || reserve.level !== "low") return [];
  return [{
    key: `reserve_low:${isoWeekKey(clock.date)}`,
    kind: "reserve_low",
    title: `Réserve fiscale trop basse : il manque ${formatEur(reserve.shortfall)}`,
    body: `${formatEur(reserve.balance)} en réserve pour ${formatEur(reserve.due)} dus. Complète ta caisse Réserve fiscale.`,
    url: "/caisses",
    date: clock.date,
  }];
}
