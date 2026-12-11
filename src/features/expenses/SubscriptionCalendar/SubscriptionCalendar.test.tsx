import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_FX_TO_EUR } from "../../../domain/rules/rules.constants";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { SubscriptionCalendar } from "./SubscriptionCalendar";

const subs: Subscription[] = [
  {
    id: "s1",
    label: "YouTube Premium",
    scope: "perso",
    categoryId: "abonnements",
    prices: [{ id: "p1", from: "2026-06-03", amount: 12.99, currency: "EUR", period: "mensuel", planLabel: null }],
    endDate: null,
  },
  {
    id: "s2",
    label: "Railway",
    scope: "pro",
    categoryId: "logiciels",
    prices: [{ id: "p2", from: "2026-06-25", amount: 12.8, currency: "USD", period: "mensuel", planLabel: null }],
    endDate: null,
  },
];

describe("SubscriptionCalendar", () => {
  it("renders the month calendar with brand logos, day details, upcoming renewals, and month navigation", async () => {
    const onSelect = vi.fn();
    render(<SubscriptionCalendar subscriptions={subs} today="2026-12-11" fx={DEFAULT_FX_TO_EUR} onSelectSubscription={onSelect} />);
    expect(screen.getByTestId("calendar-month-title")).toHaveTextContent("Décembre 2026");
    expect(screen.getByTestId("calendar-day-detail")).toHaveTextContent("Railway");
    expect(screen.getByTestId("upcoming-renewals")).toHaveTextContent("Dans 14 j");

    await userEvent.click(screen.getByRole("button", { name: /^3 déc\. 2026/i }));
    expect(screen.getByTestId("calendar-day-detail")).toHaveTextContent("YouTube Premium");

    await userEvent.click(screen.getByRole("button", { name: "Mois suivant" }));
    expect(screen.getByTestId("calendar-month-title")).toHaveTextContent("Janvier 2027");
  });
});
