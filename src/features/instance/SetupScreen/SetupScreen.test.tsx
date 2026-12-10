import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { INFO, instanceModule, resetInstanceMock, setStatus } from "../testing/instanceMock";
import { SetupScreen } from "./SetupScreen";

vi.mock("../../../instance", async () => (await import("../testing/instanceMock")).instanceModule);

beforeEach(() => {
  resetInstanceMock();
  setStatus({ phase: "setup", info: { ...INFO, setupRequired: true }, user: null });
});

const fill = async (password: string, confirm: string) => {
  await userEvent.type(screen.getByLabelText("E-mail"), "owner@example.test");
  await userEvent.type(screen.getByLabelText("Mot de passe"), password);
  await userEvent.type(screen.getByLabelText("Confirme le mot de passe"), confirm);
  await userEvent.click(screen.getByRole("button", { name: "Créer le compte" }));
};

describe("SetupScreen", () => {
  it("shows the heading, the hint and no token field by default", () => {
    render(<SetupScreen />);
    expect(screen.getByRole("heading", { level: 1, name: "Créer ton compte" })).toBeInTheDocument();
    expect(screen.getByText("12 caractères minimum")).toBeInTheDocument();
    expect(screen.queryByLabelText("Code d'installation")).not.toBeInTheDocument();
  });

  it("asks for the install code when required", () => {
    setStatus({ phase: "setup", info: { ...INFO, setupTokenRequired: true }, user: null });
    render(<SetupScreen />);
    expect(screen.getByLabelText("Code d'installation")).toBeInTheDocument();
  });

  it("rejects mismatching passwords", async () => {
    render(<SetupScreen />);
    await fill("motdepasse-solide-1", "motdepasse-solide-2");
    expect(await screen.findByRole("alert")).toHaveTextContent("Les deux mots de passe ne correspondent pas.");
    expect(instanceModule.submitSetup).not.toHaveBeenCalled();
  });

  it("rejects short passwords", async () => {
    render(<SetupScreen />);
    await fill("court", "court");
    expect(await screen.findByRole("alert")).toHaveTextContent("au moins 12 caractères");
    expect(instanceModule.submitSetup).not.toHaveBeenCalled();
  });

  it("creates the account, offers a passkey and finishes on Plus tard", async () => {
    render(<SetupScreen />);
    await fill("motdepasse-solide-1", "motdepasse-solide-1");
    expect(await screen.findByRole("heading", { level: 1, name: "Ajouter une passkey ?" })).toBeInTheDocument();
    expect(instanceModule.submitSetup).toHaveBeenCalledWith({ email: "owner@example.test", password: "motdepasse-solide-1" });
    expect(instanceModule.finishSetup).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Plus tard" }));
    await waitFor(() => expect(instanceModule.finishSetup).toHaveBeenCalledOnce());
    expect(instanceModule.registerPasskey).not.toHaveBeenCalled();
  });

  it("registers a passkey then finishes", async () => {
    instanceModule.registerPasskey.mockResolvedValue(undefined);
    render(<SetupScreen />);
    await fill("motdepasse-solide-1", "motdepasse-solide-1");
    await userEvent.click(await screen.findByRole("button", { name: "Ajouter une passkey" }));
    await waitFor(() => expect(instanceModule.finishSetup).toHaveBeenCalledOnce());
    expect(instanceModule.registerPasskey).toHaveBeenCalledOnce();
  });

  it("skips the passkey offer when the browser has no WebAuthn", async () => {
    instanceModule.supportsPasskeys.mockReturnValue(false);
    render(<SetupScreen />);
    await fill("motdepasse-solide-1", "motdepasse-solide-1");
    await waitFor(() => expect(instanceModule.finishSetup).toHaveBeenCalledOnce());
    expect(screen.queryByRole("heading", { name: "Ajouter une passkey ?" })).toBeNull();
  });

  it("links the error to the inputs", async () => {
    render(<SetupScreen />);
    await fill("court", "court");
    const alert = await screen.findByRole("alert");
    expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Mot de passe")).toHaveAttribute("aria-describedby", alert.id);
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-describedby", alert.id);
  });

  it("moves focus to the heading when the passkey offer appears", async () => {
    render(<SetupScreen />);
    expect(screen.getByRole("heading", { level: 1, name: "Créer ton compte" })).toHaveFocus();
    await fill("motdepasse-solide-1", "motdepasse-solide-1");
    expect(await screen.findByRole("heading", { level: 1, name: "Ajouter une passkey ?" })).toHaveFocus();
  });

  it("shows a finish error on the passkey offer", async () => {
    instanceModule.finishSetup.mockRejectedValue(new Error("x"));
    render(<SetupScreen />);
    await fill("motdepasse-solide-1", "motdepasse-solide-1");
    await userEvent.click(await screen.findByRole("button", { name: "Plus tard" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Création du compte impossible.");
    expect(screen.getByRole("heading", { level: 1, name: "Ajouter une passkey ?" })).toBeInTheDocument();
  });
});
