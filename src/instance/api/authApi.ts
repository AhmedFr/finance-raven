import { API_PATHS, authResponseSchema, type AuthResponse, type LoginRequest, type SetupRequest } from "./contract";
import type { Requester } from "./request";

export function createAuthApi(request: Requester) {
  return {
    setup: (input: SetupRequest): Promise<AuthResponse> => request("POST", API_PATHS.setup, { body: input, schema: authResponseSchema }),
    login: (input: LoginRequest): Promise<AuthResponse> => request("POST", API_PATHS.login, { body: input, schema: authResponseSchema }),
    logout: (): Promise<void> => request("POST", API_PATHS.logout),
  };
}
