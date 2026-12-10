import { lookup } from "node:dns/promises";
import type { HostResolver } from "./notifications.types";

export const systemHostResolver: HostResolver = async (host) => {
  const results = await lookup(host, { all: true });
  return results.map((entry) => entry.address);
};
