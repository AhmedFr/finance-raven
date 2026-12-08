import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ProjectionSheet } from "./ProjectionSheet";

const props = {
  sources: [{ id: "a", name: "Atelier Lumen", currency: "EUR" as const, zone: "FR" as const }],
  defaultDate: "2027-01-01", lags: {}, onSubmit: vi.fn(), onClose: vi.fn(),
};

describe("ProjectionSheet", () => {
  it("shows the form in a drawer titled Projection when open", () => {
    render(<ProjectionSheet {...props} open />);
    expect(screen.getByRole("dialog", { name: "Projection" })).toBeInTheDocument();
    expect(screen.getByLabelText("Montant mensuel")).toBeInTheDocument();
  });
  it("renders no form when closed", () => {
    render(<ProjectionSheet {...props} open={false} />);
    expect(screen.queryByLabelText("Montant mensuel")).toBeNull();
  });
});
