import { vi } from "vitest";
import type { InstanceInfo, InstanceStatus } from "../../../instance";

export const INFO: InstanceInfo = {
  app: "finance-raven",
  mode: "instance",
  version: "1.0.0",
  setupRequired: false,
  setupTokenRequired: false,
  passkeyAvailable: true,
  user: null,
};

export const defaultStatus = (): InstanceStatus => ({
  mode: "instance",
  phase: "ready",
  info: INFO,
  user: { email: "owner@example.test" },
  sync: "idle",
  lastSavedAt: null,
  notice: null,
});

export const mockStatus: { current: InstanceStatus } = { current: defaultStatus() };

export const setStatus = (patch: Partial<InstanceStatus>) => {
  mockStatus.current = { ...defaultStatus(), ...patch };
};

export const makeApiError = (status: number, code: string, message = "boom", retryAfterSeconds?: number) =>
  Object.assign(new Error(message), { status, code, retryAfterSeconds, isApiError: true });

export const instanceModule = {
  resolveInitialMode: vi.fn(),
  probeInstance: vi.fn(),
  rememberInstanceMode: vi.fn(),
  startInstance: vi.fn(),
  submitSetup: vi.fn(),
  finishSetup: vi.fn(),
  submitLogin: vi.fn(),
  loginWithPasskey: vi.fn(),
  registerPasskey: vi.fn(),
  listPasskeys: vi.fn(),
  logout: vi.fn(),
  importBackupToInstance: vi.fn(),
  dismissNotice: vi.fn(),
  supportsPasskeys: vi.fn(() => true),
  useInstanceStatus: <T>(selector: (s: InstanceStatus) => T) => selector(mockStatus.current),
  isApiError: (e: unknown) => typeof e === "object" && e !== null && "isApiError" in e,
};

export const resetInstanceMock = () => {
  for (const value of Object.values(instanceModule)) {
    if (typeof value === "function" && "mockReset" in value) (value as ReturnType<typeof vi.fn>).mockReset();
  }
  instanceModule.startInstance.mockResolvedValue(undefined);
  instanceModule.submitSetup.mockResolvedValue(undefined);
  instanceModule.finishSetup.mockResolvedValue(undefined);
  instanceModule.listPasskeys.mockResolvedValue([]);
  instanceModule.supportsPasskeys.mockReturnValue(true);
  mockStatus.current = defaultStatus();
};
