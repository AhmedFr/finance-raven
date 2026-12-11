import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { BrandLogo } from "./BrandLogo";

describe("BrandLogo", () => {
  it("renders an inline SVG icon for a matched brand", () => {
    render(<BrandLogo label="YouTube Premium" />);
    const logo = screen.getByTestId("brand-logo");
    expect(logo).toHaveAttribute("data-brand", "youtube");
    expect(logo.querySelector("svg path")).toBeTruthy();
  });

  it("renders a monogram for a French or custom service", () => {
    render(<BrandLogo label="Bouygues Telecom" />);
    const logo = screen.getByTestId("brand-logo");
    expect(logo).toHaveAttribute("data-brand", "bouygues");
    expect(logo).toHaveTextContent("BT");
  });
});
