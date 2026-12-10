import type { InstanceInfo, SessionUser } from "../api/contract";

export type AppMode = "local" | "instance";
export type InstancePhase = "booting" | "setup" | "login" | "loading" | "ready";
export type SyncState = "idle" | "saving" | "saved" | "offline" | "error";

export interface InstanceNotice {
  kind: "conflict" | "imported" | "schema_mismatch" | "session_expired" | "save_failed" | "pending_lost";
  message: string;
}

export interface InstanceStatus {
  mode: AppMode;
  phase: InstancePhase;
  info: InstanceInfo | null;
  user: SessionUser | null;
  sync: SyncState;
  lastSavedAt: string | null;
  notice: InstanceNotice | null;
}
