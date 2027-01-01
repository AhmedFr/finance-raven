import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildComparison } from "../../../../domain/statuses/comparison";
import { SAMPLE_COMPARISON_RESULTS } from "./StatusComparison.fixtures";
import { StatusComparison } from "./StatusComparison";

const rows = (over: Partial<Parameters<typeof buildComparison>[0]> = {}) =>
  buildComparison({ results: SAMPLE_COMPARISON_RESULTS, currentMicro: "bareme", outOfMicro: false, vflDeadlinePassed: false, ...over });

describe("StatusComparison", () => {
  it("shows the difference with the current regime and never calls an inactive VFL best without its condition", () => {
    render(<StatusComparison year={2027} rows={rows()} />);
    expect(screen.getByTestId("compare-micro_bareme")).toHaveTextContent("Ta base");
    const vfl = screen.getByTestId("compare-micro_vfl");
    expect(vfl).toHaveTextContent("Meilleur net");
    expect(vfl).toHaveTextContent("Sous conditions");
    expect(vfl).toHaveTextContent(/\+ 3\s?000/);
    expect(screen.getByTestId("compare-eurl_is")).toHaveTextContent(/- 2\s?000/);
  });

  it("does not rank an option that can no longer be taken for the year", () => {
    render(<StatusComparison year={2027} rows={rows({ vflDeadlinePassed: true })} />);
    const vfl = screen.getByTestId("compare-micro_vfl");
    expect(vfl).toHaveTextContent("Trop tard pour 2027");
    expect(vfl).toHaveTextContent(/43\s?000/);
    expect(vfl).toHaveTextContent(/\+ 3\s?000/);
    expect(vfl).not.toHaveTextContent("Sous conditions");
    expect(vfl).not.toHaveTextContent("Meilleur net");
    expect(screen.getByTestId("compare-ei_reel")).toHaveTextContent("Meilleur net");
  });

  it("keeps an option already on the profile in the race after the date", () => {
    render(<StatusComparison year={2027} rows={rows({ currentMicro: "vfl", vflDeadlinePassed: true })} />);
    expect(screen.getByTestId("compare-micro_vfl")).toHaveTextContent("Meilleur net");
    expect(screen.getByTestId("compare-micro_vfl")).not.toHaveTextContent("Trop tard");
  });

  it("takes micro out of the race once the calendar has left the regime", () => {
    render(<StatusComparison year={2027} rows={rows({ outOfMicro: true })} />);
    expect(screen.getByTestId("compare-micro_vfl")).toHaveTextContent("Plus possible cette année-là");
    expect(screen.getByTestId("compare-micro_vfl")).not.toHaveTextContent("Meilleur net");
    expect(screen.getByTestId("compare-ei_reel")).toHaveTextContent("Meilleur net");
  });

  it("names no best while a split is still being computed", () => {
    const { eurl_is: _pending, ...results } = SAMPLE_COMPARISON_RESULTS;
    render(<StatusComparison year={2027} rows={rows({ results })} />);
    expect(screen.getByTestId("compare-eurl_is")).toHaveTextContent("Calcul en cours");
    expect(screen.queryByText("Meilleur net")).toBeNull();
  });
});
