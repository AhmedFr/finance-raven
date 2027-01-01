import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StatusEngine, StatusResult } from "../../../../domain/statuses/statuses.types";
import { useAppStore } from "../../../../store/appStore";
import { initialState } from "../../../../store/defaults";
import { SimulatorSection } from "./SimulatorSection";

const loader = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock("../../../../domain/statuses/loadStatusEngine", () => ({ loadStatusEngine: loader.load }));

const result = (option: StatusResult["option"], mid: number, over: Partial<StatusResult> = {}): StatusResult => ({
  option, label: option, available: true, warnings: [], netInPocket: { low: mid - 100, mid, high: mid + 100 },
  leftInCompany: { low: 0, mid: 0, high: 0 }, remuneration: 0, dividends: 0, cotisations: 0, incomeTax: 0, corporateTax: 0,
  dividendTax: 0, fixedCosts: 0, retirementQuarters: 4, assumptions: [{ id: "shared", label: "Hypothèse commune", verified: true, sourceUrl: "https://example.org/x" }], ...over,
});

const simulate = vi.fn((): StatusResult[] => [
  result("micro", 30000),
  result("ei_reel", 31000),
  result("eurl_is", 36000),
  result("sasu_is", 34000, { retirementQuarters: 0, warnings: ["Aucun trimestre validé sans salaire."], assumptions: [{ id: "own", label: "Capital supposé", verified: false, sourceUrl: null }] }),
]);
const engine: StatusEngine = {
  id: "native",
  simulate,
  simulateOption: (option, input) => result(option, input.microTax === "vfl" ? 32000 : 30000),
  bestSplit: (option) => ({ salaryShare: 0.35, dividendShare: 1, result: result(option, 37000) }),
  rules: () => [],
};

beforeEach(() => {
  simulate.mockClear();
  loader.load.mockReset();
  useAppStore.setState({ ...initialState("2026-10-09"), onboarded: true });
});

describe("SimulatorSection", () => {
  it("shows a loading state until the engine resolves", async () => {
    loader.load.mockResolvedValue(engine);
    render(<SimulatorSection />);
    expect(screen.getByText(/Chargement du moteur/)).toBeInTheDocument();
    await waitFor(() => expect(screen.getByTestId("status-result-micro")).toBeInTheDocument());
    expect(screen.queryByText(/Chargement du moteur/)).toBeNull();
  });

  it("renders one block per option, compares the choices and warns on 0 quarters", async () => {
    loader.load.mockResolvedValue(engine);
    render(<SimulatorSection />);
    await screen.findByTestId("status-result-sasu_is");
    for (const o of ["micro", "ei_reel", "eurl_is", "sasu_is"]) expect(screen.getByTestId(`status-result-${o}`)).toHaveTextContent("Net dans ta poche");
    await waitFor(() => expect(within(screen.getByTestId("compare-eurl_is")).getByText("Meilleur net")).toBeInTheDocument());
    expect(screen.getByText("Aucun trimestre validé")).toBeInTheDocument();
  });

  it("writes the found shares to the scenario", async () => {
    loader.load.mockResolvedValue(engine);
    render(<SimulatorSection />);
    const sasu = await screen.findByTestId("status-result-sasu_is");
    await userEvent.click(await within(sasu).findByRole("button", { name: "Utiliser ces parts" }));
    expect(useAppStore.getState().bascule.scenarios[0]).toMatchObject({ salaryShare: 0.35, dividendShare: 1 });
    expect(screen.getByLabelText("Part en rémunération")).toHaveValue("35");
  });

  it("lists distinct assumptions under Hypothèses with a disclaimer", async () => {
    loader.load.mockResolvedValue(engine);
    render(<SimulatorSection />);
    await screen.findByRole("heading", { name: "Hypothèses" });
    expect(screen.getAllByText("Hypothèse commune")).toHaveLength(1);
    expect(screen.getByText("Capital supposé")).toBeInTheDocument();
    expect(screen.getByText(/à discuter avec ton comptable/)).toBeInTheDocument();
  });

  it("persists each change with updateScenario and resets to calendar values", async () => {
    loader.load.mockResolvedValue(engine);
    render(<SimulatorSection />);
    await screen.findByTestId("status-result-micro");
    const selectedYear = Number((screen.getByLabelText("Année") as HTMLSelectElement).value);
    fireEvent.change(screen.getByLabelText("Part en rémunération"), { target: { value: "80" } });
    expect(useAppStore.getState().bascule.scenarios.find((s) => s.year === selectedYear)?.salaryShare).toBe(0.8);
    fireEvent.change(screen.getByLabelText("CA de l'année"), { target: { value: "55000" } });
    expect(useAppStore.getState().bascule.scenarios.find((s) => s.year === selectedYear)?.revenueOverride).toBe(55000);
    await userEvent.click(screen.getByRole("button", { name: "Revenir aux valeurs du calendrier" }));
    expect(useAppStore.getState().bascule.scenarios.find((s) => s.year === selectedYear)).toMatchObject({ revenueOverride: null, salaryShare: 0.5 });
  });
});
