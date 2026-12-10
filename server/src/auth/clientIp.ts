import { getConnInfo } from "@hono/node-server/conninfo";
import type { Context } from "hono";
import type { AppConfig } from "../app.types";
import { UNKNOWN_IP } from "./auth.constants";

export function clientIp(c: Context, config: AppConfig): string {
  if (config.trustProxy) {
    const hops = c.req.header("x-forwarded-for")?.split(",") ?? [];
    const last = hops[hops.length - 1]?.trim();
    if (last) return last;
  }
  try {
    return getConnInfo(c).remote.address ?? UNKNOWN_IP;
  } catch {
    return UNKNOWN_IP;
  }
}
