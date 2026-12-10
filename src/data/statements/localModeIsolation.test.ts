import { describe, expect, it, vi } from "vitest";

describe("local mode isolation", () => {
  it("never loads the instance repository when the store runs in local mode", async () => {
    vi.resetModules();
    const factory = vi.fn();
    vi.doMock("./instance/createInstanceRepository", () => {
      factory();
      return { createInstanceRepository: vi.fn() };
    });
    const { useStatementsStore } = await import("./statementsStore");
    await import("./index");
    await useStatementsStore.getState().ensureLoaded().catch(() => undefined);
    expect(factory).not.toHaveBeenCalled();
    vi.doUnmock("./instance/createInstanceRepository");
  });

  it("loads the instance repository on demand in instance mode", async () => {
    vi.resetModules();
    const { resolveRepository } = await import("./resolveRepository");
    const repository = await resolveRepository("instance");
    expect(repository.kind).toBe("instance");
  });
});
