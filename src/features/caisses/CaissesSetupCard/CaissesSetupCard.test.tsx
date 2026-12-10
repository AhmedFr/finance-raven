import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CaissesSetupCard } from "./CaissesSetupCard";

describe("CaissesSetupCard", () => {
  it("explains the principle and starts the setup", async () => {
    const onSetup = vi.fn();
    render(<CaissesSetupCard onSetup={onSetup} />);
    expect(screen.getByRole("region", { name: "Créer tes caisses" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Créer mes caisses" }));
    expect(onSetup).toHaveBeenCalledOnce();
  });
});
