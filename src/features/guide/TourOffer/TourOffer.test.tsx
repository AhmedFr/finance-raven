import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const start = vi.fn();
vi.mock("../tour/tourStore", () => ({ useTourStore: (select: (s: { start: () => void }) => unknown) => select({ start }) }));
import { useAppStore } from "../../../store/appStore";
import { initialState } from "../../../store/defaults";
import { TourOffer } from "./TourOffer";

beforeEach(() => {
  start.mockReset();
  useAppStore.setState(initialState("2026-10-09"));
});

describe("TourOffer", () => {
  it("starts the tour", async () => {
    render(<TourOffer />);
    expect(screen.getByRole("region", { name: "Nouveau ici ? Fais le tour de l'app" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Faire le tour" }));
    expect(start).toHaveBeenCalledTimes(1);
  });

  it("sets later and disappears", async () => {
    render(<TourOffer />);
    await userEvent.click(screen.getByRole("button", { name: "Plus tard" }));
    expect(useAppStore.getState().guide.tour).toBe("later");
    expect(screen.queryByTestId("tour-offer")).toBeNull();
  });

  it.each(["later", "done"] as const)("is hidden when the tour is %s", (tour) => {
    useAppStore.getState().setTourStatus(tour);
    render(<TourOffer />);
    expect(screen.queryByTestId("tour-offer")).toBeNull();
  });
});
