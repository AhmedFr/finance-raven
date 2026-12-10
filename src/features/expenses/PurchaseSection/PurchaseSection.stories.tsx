import type { Meta, StoryObj } from "@storybook/react-vite";
import { PurchaseSection } from "./PurchaseSection";

const meta = {
  title: "Expenses/PurchaseSection",
  component: PurchaseSection,
  args: {
    fx: { USD: 0.87, GBP: 1.17, CHF: 1.07 },
    onAdd: () => {},
    onOpen: () => {},
    groups: [{
      monthIndex: 2026 * 12 + 5,
      label: "juin 2026",
      total: 129,
      purchases: [{ id: "a", date: "2026-06-12", label: "Casque audio", amount: 129, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" }],
    }],
  },
} satisfies Meta<typeof PurchaseSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { groups: [] } };
