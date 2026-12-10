import type { InstanceApi } from "../api/createInstanceApi";
import type { InstanceInfo, LoginRequest, Passkey, SessionUser, SetupRequest } from "../api/contract";
import type { InstanceAdapter } from "../../store/storage/instanceAdapter.types";
import { isApiError } from "../api/apiError";
import { notice } from "../status/notices.constants";
import type { StatusStore } from "../status/instanceStatus.store";
import type { StoreBinding } from "./storeBinding.types";

export interface SessionDeps {
  api: InstanceApi;
  adapter: InstanceAdapter;
  binding: StoreBinding;
  status: StatusStore;
  probe: () => Promise<InstanceInfo | null>;
}

export function createSession({ api, adapter, binding, status, probe }: SessionDeps) {
  const patch = status.setState;

  const loadAndEnter = async (user: SessionUser): Promise<void> => {
    patch({ user, phase: "loading" });
    adapter.resume();
    try {
      const result = await adapter.loadRemote();
      if (result === "unauthorized") return patch({ user: null, phase: "login" });
      await binding.rehydrate();
      patch({ phase: "ready", sync: result === "offline" ? "offline" : "idle" });
    } catch (error) {
      patch({ user: null, phase: "login" });
      throw error;
    }
  };

  const startOffline = async (): Promise<void> => {
    if (!adapter.hasCache()) return patch({ phase: "login", user: null });
    adapter.resume();
    adapter.setOffline();
    await binding.rehydrate();
    patch({ phase: "ready", sync: "offline" });
  };

  return {
    async startInstance(info: InstanceInfo | null): Promise<void> {
      adapter.suspend();
      binding.setStorage(adapter.storage);
      binding.reset();
      patch({ mode: "instance", info, notice: null });
      if (info === null) return startOffline();
      if (info.setupRequired) return patch({ phase: "setup", user: null });
      if (info.user) return loadAndEnter(info.user);
      patch({ phase: "login", user: null });
    },

    async submitSetup(input: SetupRequest): Promise<void> {
      const { user } = await api.setup(input);
      patch({ user, phase: "setup" });
    },

    async finishSetup(): Promise<void> {
      const user = status.getState().user;
      if (user) await loadAndEnter(user);
    },

    async submitLogin(input: LoginRequest): Promise<void> {
      const { user } = await api.login(input);
      await loadAndEnter(user);
    },

    async loginWithPasskey(): Promise<void> {
      const { user } = await api.loginWithPasskey();
      await loadAndEnter(user);
    },

    async registerPasskey(label?: string): Promise<void> {
      await api.registerPasskey(label);
      const info = status.getState().info;
      if (info) patch({ info: { ...info, passkeyAvailable: true } });
    },

    listPasskeys(): Promise<Passkey[]> {
      return api.listPasskeys();
    },

    async logout(): Promise<void> {
      adapter.suspend();
      try {
        await api.logout();
      } catch (error) {
        if (!isApiError(error) || error.status !== 401) {
          adapter.resume();
          throw error;
        }
      }
      patch({ phase: "login", user: null, sync: "idle", lastSavedAt: null, notice: null });
      adapter.clear();
      binding.reset();
      const info = await probe();
      if (info) patch({ info });
    },

    async importBackupToInstance(text: string): Promise<void> {
      adapter.suspend();
      try {
        adapter.applyDocument(await api.importState(text));
      } finally {
        adapter.resume();
      }
      await binding.rehydrate();
      patch({ sync: "idle", notice: notice("imported") });
    },

    dismissNotice(): void {
      patch({ notice: null });
    },
  };
}
