import { API_PATHS, instanceInfoSchema, type InstanceInfo } from "../api/contract";
import { PROBE_TIMEOUT_MS } from "../instance.constants";

export interface ProbeOptions {
  fetch?: typeof fetch;
  timeoutMs?: number;
}

export async function probeInstance(options: ProbeOptions = {}): Promise<InstanceInfo | null> {
  const fetchImpl = options.fetch ?? ((input, init) => fetch(input, init));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), options.timeoutMs ?? PROBE_TIMEOUT_MS);
  try {
    const response = await fetchImpl(API_PATHS.instance, {
      signal: controller.signal,
      credentials: "same-origin",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) return null;
    const parsed = instanceInfoSchema.safeParse(await response.json());
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
