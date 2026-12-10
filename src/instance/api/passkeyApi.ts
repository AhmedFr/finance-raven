import { ApiError } from "./apiError";
import {
  API_PATHS,
  authResponseSchema,
  passkeyListSchema,
  passkeySchema,
  webauthnOptionsResponseSchema,
  type AuthResponse,
  type Passkey,
} from "./contract";
import type { Requester } from "./request";

const CANCELLED = "Passkey annulée ou refusée.";

async function ceremony<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch {
    throw new ApiError(0, "passkey_failed", CANCELLED);
  }
}

export function createPasskeyApi(request: Requester) {
  return {
    listPasskeys: async (): Promise<Passkey[]> => (await request("GET", API_PATHS.passkeys, { schema: passkeyListSchema })).passkeys,
    deletePasskey: (id: string): Promise<void> => request("DELETE", `${API_PATHS.passkeys}/${encodeURIComponent(id)}`),
    registerPasskey: async (label?: string): Promise<Passkey> => {
      const { challengeId, options } = await request("POST", API_PATHS.passkeyRegisterOptions, { schema: webauthnOptionsResponseSchema });
      const response = await ceremony(async () => {
        const { startRegistration } = await import("@simplewebauthn/browser");
        return startRegistration({ optionsJSON: options as never });
      });
      return request("POST", API_PATHS.passkeyRegisterVerify, { body: { challengeId, label, response }, schema: passkeySchema });
    },
    loginWithPasskey: async (): Promise<AuthResponse> => {
      const { challengeId, options } = await request("POST", API_PATHS.passkeyLoginOptions, { schema: webauthnOptionsResponseSchema });
      const response = await ceremony(async () => {
        const { startAuthentication } = await import("@simplewebauthn/browser");
        return startAuthentication({ optionsJSON: options as never });
      });
      return request("POST", API_PATHS.passkeyLoginVerify, { body: { challengeId, response }, schema: authResponseSchema });
    },
  };
}
