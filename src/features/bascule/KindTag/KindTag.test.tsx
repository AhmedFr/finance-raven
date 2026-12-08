import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KindTag } from "./KindTag";

describe("KindTag", () => {
  it.each([
    ["real", "Réel"],
    ["planned", "Prévu"],
    ["projected", "Projeté"],
  ] as const)("renders %s as %s", (kind, label) => {
    render(<KindTag kind={kind} />);
    expect(screen.getByText(label)).toHaveAttribute("data-kind", kind);
  });
});
