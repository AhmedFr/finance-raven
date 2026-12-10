import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "./ProgressBar";

describe("ProgressBar", () => {
  it("exposes the rounded percentage", () => {
    render(<ProgressBar ratio={0.456} label="Précaution" />);
    expect(screen.getByRole("progressbar", { name: "Précaution" })).toHaveAttribute("aria-valuenow", "46");
  });

  it("clamps out of range and invalid ratios", () => {
    const { rerender } = render(<ProgressBar ratio={2} label="A" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
    rerender(<ProgressBar ratio={Number.NaN} label="A" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  });
});
