import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { instanceModule, makeApiError, resetInstanceMock } from "../testing/instanceMock";
import { PasskeyOffer } from "./PasskeyOffer";

vi.mock("../../../instance", async () => (await import("../testing/instanceMock")).instanceModule);

beforeEach(() => resetInstanceMock());

describe("PasskeyOffer", () => {
  it("shows the setup error when finishing fails after a successful registration", async () => {
    instanceModule.registerPasskey.mockResolvedValue(undefined);
    const onDone = vi.fn().mockRejectedValue(makeApiError(0, "network"));
    render(<PasskeyOffer onDone={onDone} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une passkey" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Instance injoignable. Vérifie ta connexion.");
    expect(screen.getByRole("alert")).not.toHaveTextContent("passkey");
  });

  it("shows the passkey error when the registration fails and does not finish", async () => {
    instanceModule.registerPasskey.mockRejectedValue(new Error("cancelled"));
    const onDone = vi.fn();
    render(<PasskeyOffer onDone={onDone} />);
    await userEvent.click(screen.getByRole("button", { name: "Ajouter une passkey" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Ajout de la passkey annulé ou impossible.");
    expect(onDone).not.toHaveBeenCalled();
  });

  it("shows the setup error on Plus tard", async () => {
    const onDone = vi.fn().mockRejectedValue(new Error("x"));
    render(<PasskeyOffer onDone={onDone} />);
    await userEvent.click(screen.getByRole("button", { name: "Plus tard" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Création du compte impossible.");
  });

  it("disables both buttons while busy and ignores a double tap", async () => {
    let release: () => void = () => undefined;
    const onDone = vi.fn(() => new Promise<void>((resolve) => { release = resolve; }));
    render(<PasskeyOffer onDone={onDone} />);
    const later = screen.getByRole("button", { name: "Plus tard" });
    await userEvent.dblClick(later);
    expect(onDone).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Plus tard" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Ajouter une passkey" })).toBeDisabled();
    release();
    await waitFor(() => expect(screen.getByRole("button", { name: "Plus tard" })).toBeEnabled());
  });

  it("moves focus to the heading", () => {
    render(<PasskeyOffer onDone={vi.fn()} />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
  });
});
