import { instanceSession } from "./session/instanceSession";

export { resolveInitialMode, rememberInstanceMode } from "./mode/resolveInitialMode";
export { probeInstance } from "./mode/probeInstance";
export { supportsPasskeys } from "./mode/supportsPasskeys";
export { useInstanceStatus } from "./status/useInstanceStatus";
export { ApiError, isApiError } from "./api/apiError";
export type { AppMode, InstanceStatus, InstancePhase, SyncState, InstanceNotice } from "./status/instanceStatus.types";

export const startInstance = instanceSession.startInstance;
export const submitSetup = instanceSession.submitSetup;
export const finishSetup = instanceSession.finishSetup;
export const submitLogin = instanceSession.submitLogin;
export const loginWithPasskey = instanceSession.loginWithPasskey;
export const registerPasskey = instanceSession.registerPasskey;
export const listPasskeys = instanceSession.listPasskeys;
export const logout = instanceSession.logout;
export const importBackupToInstance = instanceSession.importBackupToInstance;
export const dismissNotice = instanceSession.dismissNotice;
export type { ApiErrorCode, InstanceInfo, LoginRequest, Passkey, SessionUser, SetupRequest } from "./api/contract";
