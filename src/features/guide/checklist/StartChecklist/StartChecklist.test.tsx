import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const getNotificationSettings = vi.fn(() => new Promise(() => undefined));
vi.mock("../../../notifications/client", () => ({
  notificationsApi: { getNotificationSettings: () => getNotificationSettings() },
}));
import { instanceStatusStore } from "../../../../instance/status/instanceStatus.store";
import { makeEntry } from "../../../../domain/testing/fixtures";
import { useAppStore } from "../../../../store/appStore";
import { initialState } from "../../../../store/defaults";
import { seedStatements } from "../../../donnees/testing/seedStatements";
import { StartChecklist } from "./StartChecklist";

const renderIt = () => render(<MemoryRouter><StartChecklist /></MemoryRouter>);
const row = (id: string) => screen.getByTestId(`checklist-step-${id}`);

beforeEach(() => {
  getNotificationSettings.mockClear();
  useAppStore.setState(initialState("2026-10-09"));
  instanceStatusStore.setState({ mode: "local", user: null });
  seedStatements();
});

describe("StartChecklist", () => {
  it("lists five todo steps with progress values in local mode", () => {
    renderIt();
    expect(screen.getByRole("region", { name: "Bien démarrer" })).toBeInTheDocument();
    expect(screen.getByText("0 sur 5")).toBeInTheDocument();
    const bar = screen.getByRole("progressbar", { name: "Progression" });
    expect(bar).toHaveAttribute("aria-valuenow", "0");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "5");
    expect(row("start")).toHaveAttribute("data-state", "todo");
    expect(screen.queryByTestId("checklist-step-notifications")).toBeNull();
    expect(within(row("accounts")).getByRole("link", { name: "Ajouter un compte" })).toHaveAttribute("href", "/donnees/comptes");
  });

  it("marks a step done from the real state and hides its detail", () => {
    useAppStore.setState({ entries: [makeEntry()] });
    renderIt();
    expect(row("start")).toHaveAttribute("data-state", "done");
    expect(screen.getByText("1 sur 5")).toBeInTheDocument();
    expect(within(row("start")).queryByRole("link")).toBeNull();
    expect(within(row("start")).queryByRole("button")).toBeNull();
  });

  it("skips then restores a step", async () => {
    renderIt();
    await userEvent.click(within(row("budget")).getByRole("button", { name: "Passer" }));
    expect(row("budget")).toHaveAttribute("data-state", "skipped");
    expect(screen.getByText("1 sur 5")).toBeInTheDocument();
    await userEvent.click(within(row("budget")).getByRole("button", { name: "Reprendre" }));
    expect(row("budget")).toHaveAttribute("data-state", "todo");
  });

  it("hides the card with Masquer", async () => {
    renderIt();
    await userEvent.click(screen.getByRole("button", { name: "Masquer" }));
    expect(screen.queryByTestId("start-checklist")).toBeNull();
    expect(useAppStore.getState().guide.checklistHidden).toBe(true);
  });

  it("offers the demo only when there are no entries", async () => {
    renderIt();
    await userEvent.click(screen.getByRole("button", { name: "Charger la démo" }));
    expect(useAppStore.getState().entries.length).toBeGreaterThan(0);
    expect(screen.queryByRole("button", { name: "Charger la démo" })).toBeNull();
  });

  it("shows the notifications step in instance mode", () => {
    instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });
    seedStatements({ loadedFor: "instance:a@b.test" });
    renderIt();
    expect(screen.getByText("0 sur 6")).toBeInTheDocument();
    expect(row("notifications")).toHaveAttribute("data-state", "todo");
  });

  it("says everything is ready when no step is todo", async () => {
    renderIt();
    for (const id of ["start", "accounts", "caisses", "budget", "subscriptions"]) {
      await userEvent.click(within(row(id)).getByRole("button", { name: "Passer" }));
    }
    expect(screen.getByText("Tout est prêt. Tu peux masquer cette liste.")).toBeInTheDocument();
  });

  it("fires no notifications request in local mode", () => {
    renderIt();
    expect(getNotificationSettings).not.toHaveBeenCalled();
  });

  it("fires exactly one notifications request in instance mode", () => {
    instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });
    seedStatements({ loadedFor: "instance:a@b.test" });
    renderIt();
    expect(getNotificationSettings).toHaveBeenCalledTimes(1);
  });

  it("runs no hook and no request when hidden", () => {
    instanceStatusStore.setState({ mode: "instance", user: { email: "a@b.test" } });
    seedStatements({ loadedFor: "instance:a@b.test" });
    useAppStore.getState().hideChecklist();
    renderIt();
    expect(screen.queryByTestId("start-checklist")).toBeNull();
    expect(getNotificationSettings).not.toHaveBeenCalled();
  });

  it("points Passer, Reprendre and the action link at their step title", async () => {
    renderIt();
    const todo = row("budget");
    const title = todo.querySelector("#checklist-title-budget");
    expect(title).not.toBeNull();
    expect(within(todo).getByRole("button", { name: "Passer" })).toHaveAttribute("aria-describedby", "checklist-title-budget");
    expect(within(todo).getByRole("link")).toHaveAttribute("aria-describedby", "checklist-title-budget");
    await userEvent.click(within(todo).getByRole("button", { name: "Passer" }));
    expect(within(row("budget")).getByRole("button", { name: "Reprendre" })).toHaveAttribute("aria-describedby", "checklist-title-budget");
  });
});
