import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TourDialog } from "./TourDialog";

const setup = (index: number, total = 8) => {
  const handlers = { onPrev: vi.fn(), onNext: vi.fn(), onClose: vi.fn() };
  render(<TourDialog title="Pro" body="Ton activité" index={index} total={total} {...handlers} />);
  return handlers;
};

describe("TourDialog", () => {
  it("is named by its title and shows the counter", () => {
    setup(1);
    expect(screen.getByRole("dialog", { name: "Pro" })).toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Étape 2 sur 8")).toHaveAttribute("aria-live", "polite");
  });

  it("hides Précédent on the first step", () => {
    setup(0);
    expect(screen.queryByRole("button", { name: "Précédent" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Suivant" })).toBeInTheDocument();
  });

  it("shows Terminer on the last step and wires the buttons", () => {
    const { onPrev, onNext, onClose } = setup(7);
    fireEvent.click(screen.getByRole("button", { name: "Précédent" }));
    fireEvent.click(screen.getByRole("button", { name: "Terminer" }));
    fireEvent.click(screen.getByRole("button", { name: "Fermer la visite" }));
    expect([onPrev, onNext, onClose].map((f) => f.mock.calls.length)).toEqual([1, 1, 1]);
  });
});
