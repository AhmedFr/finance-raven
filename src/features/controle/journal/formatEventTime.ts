import { formatDay } from "../../../domain/format/format";
import { localDay } from "./localDay";

const TIME = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });

export function formatEventTime(at: string): string {
  const date = new Date(at);
  if (Number.isNaN(date.getTime())) return at;
  return `${formatDay(localDay(at))} ${TIME.format(date)}`;
}
