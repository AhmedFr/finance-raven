import { createInstanceAdapter } from "../../store/storage/createInstanceAdapter";
import { createInstanceApi } from "../api/createInstanceApi";
import { createBrowserCache } from "../cache/browserCache";
import { probeInstance } from "../mode/probeInstance";
import { instanceStatusStore } from "../status/instanceStatus.store";
import { appStoreBinding } from "./appStoreBinding";
import { createSession } from "./createSession";

const api = createInstanceApi((input, init) => fetch(input, init));

const adapter = createInstanceAdapter({
  api,
  cache: createBrowserCache(),
  getUser: () => instanceStatusStore.getState().user?.email ?? null,
  onStatus: (patch) => instanceStatusStore.setState(patch),
  onRemoteDocument: () => void appStoreBinding.rehydrate(),
});

export const instanceSession = createSession({ api, adapter, binding: appStoreBinding, status: instanceStatusStore, probe: () => probeInstance() });
