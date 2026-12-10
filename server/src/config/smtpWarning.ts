import type { AppConfig } from "../app.types";
import { LOCAL_HOSTNAMES } from "./config.constants";

export const INTERNAL_SMTP_HOST = "mailpit";

export function smtpWarning(config: Pick<AppConfig, "smtp" | "publicUrl">): Record<string, string> | null {
  if (config.smtp?.host !== INTERNAL_SMTP_HOST) return null;
  if ((LOCAL_HOSTNAMES as readonly string[]).includes(config.publicUrl.hostname)) return null;
  return {
    level: "warn",
    message: "SMTP_HOST points to the internal mailpit but PUBLIC_URL is not local: e-mail alerts will not reach anyone",
    smtpHost: config.smtp.host,
    publicHost: config.publicUrl.hostname,
  };
}
