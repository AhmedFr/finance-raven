import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { useAppStore } from "../../store/appStore";
import { initialState } from "../../store/defaults";
import { AppLayout } from "./AppLayout";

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
    expect(screen.getByRole("link", { name: "Règle de répartition" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Page" })).toBeInTheDocument();
  });
});
