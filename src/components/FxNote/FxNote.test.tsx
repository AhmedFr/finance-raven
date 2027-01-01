import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { FxQuotes } from "../../domain/fx/quotes.types";
import { FxNote } from "./FxNote";

const quotes: FxQuotes = {
  USD: { currency: "USD", rate: 0.87, date: "2026-12-30", source: "bce" },
  GBP: { currency: "GBP", rate: 1.17, date: null, source: "profil" },
  CHF: { currency: "CHF", rate: 1.07, date: null, source: "profil" },
};

describe("FxNote", () => {
  it("states where each rate comes from", () => {
    render(<FxNote quotes={quotes} currencies={["USD", "GBP"]} />);
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("1 $ = 0,87 €, taux BCE du 30 déc. 2026");
    expect(items[1]).toHaveTextContent("1 £ = 1,17 €, taux saisi dans Réglages");
  });
  it("renders nothing without a foreign currency", () => {
    const { container } = render(<FxNote quotes={quotes} currencies={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
