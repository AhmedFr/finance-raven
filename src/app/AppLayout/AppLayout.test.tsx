import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";
import { useTourStore } from "../../features/guide/tour";
import { useGuideRequest } from "../navigation";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { AppLayout } from "./AppLayout";

const { badges } = vi.hoisted(() => ({ badges: { deadlinesOverdue: 2, toClassify: 0, toDistribute: 0, controlTodo: 0 } }));
vi.mock("../navigation/badges/useNavBadges", () => ({ useNavBadges: () => badges }));

const original = window.matchMedia;
const mockDesktop = (matches: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches, media: query, addEventListener() {}, removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
};

const renderLayout = () => {
  useAppStore.setState({ ...initialState("2026-10-09"), onboarded: true });
  return render(
    <MemoryRouter initialEntries={["/x"]}>
      <Routes><Route element={<AppLayout />}><Route path="x" element={<h1>Page</h1>} /></Route></Routes>
    </MemoryRouter>,
  );
};

afterEach(() => { window.matchMedia = original; });

describe("AppLayout", () => {
  it("renders the dock with Plus on mobile and no sidebar", () => {
    mockDesktop(false);
    renderLayout();
    expect(screen.getAllByRole("navigation", { name: "Navigation principale" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Plus" })).toBeInTheDocument();
    expect(screen.queryByText("finance-raven")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Page" })).toBeInTheDocument();
  });

  it("renders the sidebar instead of the dock on desktop", () => {
    mockDesktop(true);
    renderLayout();
    expect(screen.getAllByRole("navigation", { name: "Navigation principale" })).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Plus" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Réglages" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Replier la navigation" })).toHaveLength(2);
    expect(screen.getByText("2 en retard")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Page" })).toBeInTheDocument();
  });

  it("opens the guide menu on request and the tour on start", async () => {
    mockDesktop(false);
    renderLayout();
    act(() => useGuideRequest.getState().request());
    expect(screen.getByRole("dialog", { name: "Guide" })).toBeInTheDocument();
    act(() => useGuideRequest.getState().clear());
    act(() => useTourStore.getState().start());
    expect(await screen.findByRole("dialog", { name: "Bienvenue dans finance-raven" })).toBeInTheDocument();
    act(() => useTourStore.getState().stop());
  });
});
