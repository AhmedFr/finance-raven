import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { CaissesSection } from "./CaissesSection";

describe("CaissesSection", () => {
  it("links the caisses and the split rule", () => {
    render(<MemoryRouter><CaissesSection /></MemoryRouter>);
    expect(screen.getByRole("region", { name: "Caisses" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Caisses" })).toHaveAttribute("href", "/caisses");
    expect(screen.getByRole("link", { name: "Règle de répartition" })).toHaveAttribute("href", "/caisses/regle");
  });
});
