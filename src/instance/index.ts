export { resolveInitialMode, rememberInstanceMode } from "./mode/resolveInitialMode";
export { probeInstance } from "./mode/probeInstance";
export { supportsPasskeys } from "./mode/supportsPasskeys";
export { useInstanceStatus } from "./status/useInstanceStatus";
export { dismissNotice } from "./status/dismissNotice";
export { ApiError, isApiError } from "./api/apiError";
export type { AppMode, InstanceStatus, InstancePhase, SyncState, InstanceNotice } from "./status/instanceStatus.types";

export {
  startInstance,
  submitSetup,
  finishSetup,
  submitLogin,
  loginWithPasskey,
  registerPasskey,
  listPasskeys,
  logout,
  importBackupToInstance,
} from "./session/lazySession";
export type { ApiErrorCode, InstanceInfo, LoginRequest, Passkey, SessionUser, SetupRequest } from "./api/contract";
