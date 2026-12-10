import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { INFO, instanceModule, makeApiError, resetInstanceMock, setStatus } from "../testing/instanceMock";
import { LoginScreen } from "./LoginScreen";

vi.mock("../../../instance", async () => (await import("../testing/instanceMock")).instanceModule);

beforeEach(() => {
  resetInstanceMock();
  setStatus({ phase: "login", user: null });
});

const submit = async () => {
  await userEvent.type(screen.getByLabelText("E-mail"), "owner@example.test");
  await userEvent.type(screen.getByLabelText("Mot de passe"), "motdepasse");
  await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
};

describe("LoginScreen", () => {
  it("submits the credentials", async () => {
    instanceModule.submitLogin.mockResolvedValue(undefined);
    render(<LoginScreen />);
    expect(screen.getByRole("heading", { level: 1, name: "Connexion" })).toBeInTheDocument();
    await submit();
    expect(instanceModule.submitLogin).toHaveBeenCalledWith({ email: "owner@example.test", password: "motdepasse" });
  });

  it("maps 401, 429 and network errors", async () => {
    instanceModule.submitLogin
      .mockRejectedValueOnce(makeApiError(401, "invalid_credentials"))
      .mockRejectedValueOnce(makeApiError(429, "rate_limited", "x", 840))
      .mockRejectedValueOnce(makeApiError(0, "network"));
    render(<LoginScreen />);
    await submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("E-mail ou mot de passe incorrect.");
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
    expect(await screen.findByText("Trop de tentatives. Réessaie dans 14 minutes.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Se connecter" }));
    expect(await screen.findByText("Instance injoignable. Vérifie ta connexion.")).toBeInTheDocument();
  });

  it("shows the passkey button only when available", async () => {
    setStatus({ phase: "login", user: null, info: { ...INFO, passkeyAvailable: false } });
    const { unmount } = render(<LoginScreen />);
    expect(screen.queryByRole("button", { name: "Se connecter avec une passkey" })).not.toBeInTheDocument();
    unmount();
    setStatus({ phase: "login", user: null });
    instanceModule.loginWithPasskey.mockResolvedValue(undefined);
    render(<LoginScreen />);
    await userEvent.click(screen.getByRole("button", { name: "Se connecter avec une passkey" }));
    expect(instanceModule.loginWithPasskey).toHaveBeenCalledOnce();
  });

  it("focuses the heading on mount and links the error to the inputs", async () => {
    instanceModule.submitLogin.mockRejectedValueOnce(makeApiError(401, "invalid_credentials"));
    render(<LoginScreen />);
    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveFocus();
    expect(screen.getByLabelText("E-mail")).not.toHaveAttribute("aria-invalid");
    await submit();
    const alert = await screen.findByRole("alert");
    for (const label of ["E-mail", "Mot de passe"]) {
      expect(screen.getByLabelText(label)).toHaveAttribute("aria-invalid", "true");
      expect(screen.getByLabelText(label)).toHaveAttribute("aria-describedby", alert.id);
    }
  });
});
