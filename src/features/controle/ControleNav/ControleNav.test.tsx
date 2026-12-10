import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { ControleNav } from "./ControleNav";

describe("ControleNav", () => {
  it("links the three sections and marks the current one", () => {
    render(<MemoryRouter initialEntries={["/controle/declarations"]}><ControleNav /></MemoryRouter>);
    expect(screen.getByRole("navigation", { name: "Sections Contrôle" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Points" })).toHaveAttribute("href", "/controle");
    expect(screen.getByRole("link", { name: "Points" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Déclarations" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Journal" })).toHaveAttribute("href", "/controle/journal");
  });

  it("marks Points on the index route", () => {
    render(<MemoryRouter initialEntries={["/controle"]}><ControleNav /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Points" })).toHaveAttribute("aria-current", "page");
  });
});
