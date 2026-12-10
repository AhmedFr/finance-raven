import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const replaceAll = vi.fn();
vi.mock("../../../data/statements/resolveRepository", () => ({ resolveRepository: async () => ({ replaceAll }) }));
import { EMPTY_STATEMENTS_DATA } from "../../../data/statements/emptyStatementsData";
import { useStatementsStore } from "../../../data/statements/statementsStore";
import { makeEntry } from "../../../domain/testing/fixtures";
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { instanceStatusStore } from "../../../instance/status/instanceStatus.store";
import { DangerSection } from "./DangerSection";

beforeEach(() => {
  replaceAll.mockReset();
  useStatementsStore.setState({ accounts: [] });
  useAppStore.setState({
  ...initialState("2026-10-09"),
  onboarded: true,
  entries: [makeEntry()],
  });
});

const setInstance = () => instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });

afterEach(() => instanceStatusStore.setState({ mode: "local", user: null }));

describe("DangerSection", () => {
  it("requires a second click before erasing everything, then resets and leaves for onboarding", async () => {
    render(
      <MemoryRouter initialEntries={["/reglages"]}>
        <Routes>
          <Route path="/reglages" element={<DangerSection />} />
          <Route path="/decouvrir" element={<p>setup</p>} />
        </Routes>
      </MemoryRouter>,
    );
    const button = screen.getByRole("button", { name: "Effacer toutes les données" });
    await userEvent.click(button);
    expect(useAppStore.getState().entries).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Confirmer : tout effacer" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Confirmer : tout effacer" }));
    expect(useAppStore.getState().onboarded).toBe(false);
    expect(useAppStore.getState().entries).toEqual([]);
    expect(screen.getByText("setup")).toBeInTheDocument();
    expect(replaceAll).toHaveBeenCalledWith(EMPTY_STATEMENTS_DATA);
  });

  it("keeps the data and shows an error when the statements cannot be cleared on the instance", async () => {
    setInstance();
    replaceAll.mockRejectedValue(new Error("offline"));
    render(
      <MemoryRouter initialEntries={["/reglages"]}>
        <Routes><Route path="/reglages" element={<DangerSection />} /></Routes>
      </MemoryRouter>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Effacer toutes les données" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmer : tout effacer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Impossible d'effacer");
    expect(useAppStore.getState().entries).toHaveLength(1);
  });
});
