import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { instanceModule, resetInstanceMock, setStatus } from "../../instance/testing/instanceMock";
import { InstanceSection } from "./InstanceSection";

vi.mock("../../../instance", async () => (await import("../../instance/testing/instanceMock")).instanceModule);

beforeEach(() => resetInstanceMock());

describe("InstanceSection", () => {
  it("renders nothing in local mode", () => {
    setStatus({ mode: "local" });
    const { container } = render(<InstanceSection />);
    expect(container).toBeEmptyDOMElement();
    expect(instanceModule.listPasskeys).not.toHaveBeenCalled();
  });

  it("shows the email, the sync status and the passkey count", async () => {
    instanceModule.listPasskeys.mockResolvedValue([{ id: "a" }, { id: "b" }]);
    render(<InstanceSection />);
    expect(screen.getByTestId("instance-user")).toHaveTextContent("Connecté en tant que owner@example.test");
    expect(screen.getByTestId("sync-status")).toHaveTextContent("Synchronisé");
    expect(await screen.findByText("2 passkeys")).toBeInTheDocument();
  });

  it.each([["saving", "Enregistrement…"], ["offline", "Hors ligne : lecture seule"], ["error", "Erreur d'enregistrement"]] as const)("labels the %s state", (sync, text) => {
    setStatus({ sync });
    render(<InstanceSection />);
    expect(screen.getByTestId("sync-status")).toHaveTextContent(text);
  });

  it("adds a passkey and refreshes the count", async () => {
    instanceModule.listPasskeys.mockResolvedValueOnce([]).mockResolvedValueOnce([{ id: "a" }]);
    instanceModule.registerPasskey.mockResolvedValue(undefined);
    render(<InstanceSection />);
    expect(await screen.findByText("Aucune passkey")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une passkey" }));
    expect(await screen.findByText("1 passkey")).toBeInTheDocument();
  });

  it("lays out the passkey button like its sibling action", () => {
    render(<InstanceSection />);
    const add = screen.getByRole("button", { name: "Ajouter une passkey" });
    const out = screen.getByRole("button", { name: "Se déconnecter" });
    expect(add.parentElement).toBe(out.parentElement);
    expect(add.className).toBe(out.className);
  });

  it("logs out", async () => {
    instanceModule.logout.mockResolvedValue(undefined);
    render(<InstanceSection />);
    await userEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));
    await waitFor(() => expect(instanceModule.logout).toHaveBeenCalledOnce());
  });

  it("explains that logout needs a connection", async () => {
    instanceModule.logout.mockRejectedValue(Object.assign(new Error("x"), { status: 0, code: "network", isApiError: true }));
    render(<InstanceSection />);
    await userEvent.click(screen.getByRole("button", { name: "Se déconnecter" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Déconnexion impossible hors ligne.");
    expect(screen.getByRole("button", { name: "Se déconnecter" })).toBeEnabled();
  });
});
