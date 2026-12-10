export interface PersistedValue {
  state: Record<string, unknown>;
  version: number;
}

export function parsePersisted(value: string): PersistedValue | null {
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { state, version } = parsed as { state?: unknown; version?: unknown };
    if (typeof state !== "object" || state === null || typeof version !== "number") return null;
    return { state: state as Record<string, unknown>, version };
  } catch {
    return null;
  }
}
