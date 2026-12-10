import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { ControlSection } from "./ControlSection";

describe("ControlSection", () => {
  it("links the three Contrôle screens", () => {
    render(<MemoryRouter><ControlSection /></MemoryRouter>);
    expect(screen.getByRole("region", { name: "Contrôle" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Points de contrôle" })).toHaveAttribute("href", "/controle");
    expect(screen.getByRole("link", { name: "Déclarations URSSAF" })).toHaveAttribute("href", "/controle/declarations");
    expect(screen.getByRole("link", { name: "Journal des modifications" })).toHaveAttribute("href", "/controle/journal");
  });
});
