import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { instanceModule, resetInstanceMock, setStatus } from "../testing/instanceMock";
import { InstanceRoot } from "./InstanceRoot";

vi.mock("../../../instance", async () => (await import("../testing/instanceMock")).instanceModule);

beforeEach(() => resetInstanceMock());

describe("InstanceRoot", () => {
  it("shows a busy state while loading", () => {
    setStatus({ phase: "loading" });
    render(<InstanceRoot info={null}><p>app</p></InstanceRoot>);
    expect(screen.getByText("Chargement de ton instance…").closest("[aria-busy]")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("app")).not.toBeInTheDocument();
  });

  it("shows the login screen", () => {
    setStatus({ phase: "login" });
    render(<InstanceRoot info={null}><p>app</p></InstanceRoot>);
    expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument();
  });

  it("renders the app with the offline banner and a notice", () => {
    setStatus({ sync: "offline", notice: { kind: "imported", message: "Sauvegarde importée sur ton instance." } });
    render(<InstanceRoot info={null}><p>app</p></InstanceRoot>);
    expect(screen.getByText("app")).toBeInTheDocument();
    expect(screen.getByTestId("offline-banner")).toBeInTheDocument();
    expect(screen.getByText("Sauvegarde importée sur ton instance.")).toBeInTheDocument();
    expect(instanceModule.probeInstance).not.toHaveBeenCalled();
  });
});
