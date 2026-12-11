import type { Meta, StoryObj } from "@storybook/react-vite";
import { DEFAULT_FX_TO_EUR } from "../../../domain/rules/rules.constants";
import type { Subscription } from "../../../domain/expenses/expenses.types";
import { SubscriptionCalendar } from "./SubscriptionCalendar";

const subs: Subscription[] = [
  { id: "1", label: "YouTube Premium", scope: "perso", categoryId: "abonnements", prices: [{ id: "p1", from: "2026-06-03", amount: 12.99, currency: "EUR", period: "mensuel", planLabel: null }], endDate: null },
  { id: "2", label: "UGC Illimité", scope: "perso", categoryId: "loisirs", prices: [{ id: "p2", from: "2026-08-05", amount: 19.9, currency: "EUR", period: "mensuel", planLabel: null }], endDate: null },
  { id: "3", label: "Hostinger", scope: "pro", categoryId: "logiciels", prices: [{ id: "p3", from: "2026-05-17", amount: 12.19, currency: "EUR", period: "mensuel", planLabel: null }], endDate: null },
  { id: "4", label: "Bouygues Telecom", scope: "perso", categoryId: "abonnements", prices: [{ id: "p4", from: "2026-07-20", amount: 23.99, currency: "EUR", period: "mensuel", planLabel: null }], endDate: null },
  { id: "5", label: "Railway", scope: "pro", categoryId: "logiciels", prices: [{ id: "p5", from: "2026-06-25", amount: 12.8, currency: "USD", period: "mensuel", planLabel: null }], endDate: null },
  { id: "6", label: "Google One", scope: "perso", categoryId: "abonnements", prices: [{ id: "p6", from: "2026-06-27", amount: 1.99, currency: "EUR", period: "mensuel", planLabel: null }], endDate: null },
];

const meta = {
  title: "Expenses/SubscriptionCalendar",
  component: SubscriptionCalendar,
  args: { subscriptions: subs, today: "2026-12-11", fx: DEFAULT_FX_TO_EUR, onSelectSubscription: () => {} },
} satisfies Meta<typeof SubscriptionCalendar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
