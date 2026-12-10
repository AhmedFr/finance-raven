import { createAuthApi } from "./authApi";
import { createPasskeyApi } from "./passkeyApi";
import { createRequester } from "./request";
import { createStateApi } from "./stateApi";

export function createInstanceApi(fetchImpl: typeof fetch) {
  const request = createRequester(fetchImpl);
  return { ...createAuthApi(request), ...createStateApi(request), ...createPasskeyApi(request) };
}

export type InstanceApi = ReturnType<typeof createInstanceApi>;
