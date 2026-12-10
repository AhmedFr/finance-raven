import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { INFO, instanceModule, resetInstanceMock, setStatus } from "../../features/instance/testing/instanceMock";
import { ModeGate } from "./ModeGate";

vi.mock("../../instance", async () => (await import("../../features/instance/testing/instanceMock")).instanceModule);

beforeEach(() => resetInstanceMock());

describe("ModeGate", () => {
  it("renders children at once in local mode without probing", () => {
    instanceModule.resolveInitialMode.mockReturnValue("local");
    render(<ModeGate><p>app</p></ModeGate>);
    expect(screen.getByText("app")).toBeInTheDocument();
    expect(instanceModule.probeInstance).not.toHaveBeenCalled();
  });

  it("waits for the probe then renders children when there is no instance", async () => {
    instanceModule.resolveInitialMode.mockReturnValue("unknown");
    let resolve: (value: null) => void = () => undefined;
    instanceModule.probeInstance.mockReturnValue(new Promise((r) => { resolve = r; }));
    render(<ModeGate><p>app</p></ModeGate>);
    expect(screen.queryByText("app")).not.toBeInTheDocument();
    resolve(null);
    expect(await screen.findByText("app")).toBeInTheDocument();
    expect(instanceModule.rememberInstanceMode).not.toHaveBeenCalled();
  });

  it("falls back to local when storage access throws and the probe fails", async () => {
    instanceModule.resolveInitialMode.mockImplementation(() => { throw new Error("denied"); });
    instanceModule.probeInstance.mockRejectedValue(new Error("x"));
    render(<ModeGate><p>app</p></ModeGate>);
    expect(await screen.findByText("app")).toBeInTheDocument();
  });

  it("remembers and boots the instance root when the probe finds one", async () => {
    instanceModule.resolveInitialMode.mockReturnValue("unknown");
    instanceModule.probeInstance.mockResolvedValue(INFO);
    setStatus({ phase: "ready" });
    render(<ModeGate><p>app</p></ModeGate>);
    expect(await screen.findByText("app")).toBeInTheDocument();
    expect(instanceModule.rememberInstanceMode).toHaveBeenCalledOnce();
    await waitFor(() => expect(instanceModule.startInstance).toHaveBeenCalledWith(INFO));
  });

  it("probes inside the instance root for a remembered instance", async () => {
    instanceModule.resolveInitialMode.mockReturnValue("instance");
    instanceModule.probeInstance.mockResolvedValue(null);
    setStatus({ phase: "booting" });
    render(<ModeGate><p>app</p></ModeGate>);
    expect(await screen.findByText("Chargement de ton instance…")).toBeInTheDocument();
    await waitFor(() => expect(instanceModule.startInstance).toHaveBeenCalledWith(null));
  });
});
