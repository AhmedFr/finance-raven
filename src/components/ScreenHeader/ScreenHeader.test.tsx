import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ScreenHeader } from "./ScreenHeader";

describe("ScreenHeader", () => {
  it("renders an h1, eyebrow and actions", () => {
    render(<ScreenHeader eyebrow="BNC" title="Impôts"><button>2026</button></ScreenHeader>);
    expect(screen.getByRole("heading", { level: 1, name: "Impôts" })).toBeInTheDocument();
    expect(screen.getByText("BNC")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2026" })).toBeInTheDocument();
  });

  it("renders the intro on its own line under the title and nothing when absent", () => {
    const { container, rerender } = render(<ScreenHeader title="Impôts" />);
    expect(container.querySelector("header > div:nth-child(2)")).toBeNull();
    rerender(<ScreenHeader title="Impôts" intro={<p>Explication</p>} />);
    expect(screen.getByText("Explication")).toBeInTheDocument();
    expect(container.querySelector("header")?.lastElementChild).toContainElement(screen.getByText("Explication"));
  });
});
