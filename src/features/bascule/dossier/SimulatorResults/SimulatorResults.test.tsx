import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SAMPLE_INPUT, SAMPLE_RESULTS } from "./SimulatorResults.fixtures";
import { SimulatorResults } from "./SimulatorResults";

const props = { years: [2026, 2027], year: 2027, onYearChange: vi.fn(), input: SAMPLE_INPUT, results: SAMPLE_RESULTS };

describe("SimulatorResults", () => {
  it("shows the four options with their net in pocket", () => {
    render(<SimulatorResults {...props} />);
    for (const option of ["micro", "ei_reel", "eurl_is", "sasu_is"]) {
      expect(within(screen.getByTestId(`dossier-result-${option}`)).getByText("Net dans ta poche")).toBeInTheDocument();
    }
    expect(screen.getByText("Micro-entreprise")).toBeInTheDocument();
    expect(screen.getByText("0 trimestre de retraite sans salaire")).toBeInTheDocument();
  });

  it("lists the assumptions once and flags the unverified one", () => {
    render(<SimulatorResults {...props} />);
    const list = screen.getByRole("region", { name: "Hypothèses retenues" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(within(list).getByText(/Taux de cotisations estimé \(à vérifier\)/)).toBeInTheDocument();
    expect(within(list).getByRole("link", { name: "source" })).toHaveAttribute("href", "https://www.impots.gouv.fr");
  });

  it("states which micro income tax was used", () => {
    const { rerender } = render(<SimulatorResults {...props} />);
    expect(screen.getByText(/impôt en micro : barème/)).toBeInTheDocument();
    rerender(<SimulatorResults {...props} input={{ ...SAMPLE_INPUT, microTax: "vfl" }} />);
    expect(screen.getByText(/impôt en micro : versement libératoire \(2,2 %\)/)).toBeInTheDocument();
  });

  it("changes the year", async () => {
    const onYearChange = vi.fn();
    render(<SimulatorResults {...props} onYearChange={onYearChange} />);
    await userEvent.selectOptions(screen.getByLabelText("Année du simulateur"), "2026");
    expect(onYearChange).toHaveBeenCalledWith(2026);
  });

  it("shows a loading hint until the engine is ready", () => {
    render(<SimulatorResults {...props} input={null} results={null} />);
    expect(screen.getByText("Calcul en cours…")).toBeInTheDocument();
  });
});
