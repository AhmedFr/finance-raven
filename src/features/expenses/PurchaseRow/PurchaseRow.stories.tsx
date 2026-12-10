import type { Meta, StoryObj } from "@storybook/react-vite";
import { PurchaseRow } from "./PurchaseRow";

const meta = {
  title: "Expenses/PurchaseRow",
  component: PurchaseRow,
  args: {
    fx: { USD: 0.87, GBP: 1.17, CHF: 1.07 },
    onOpen: () => {},
    purchase: { id: "p", date: "2026-06-10", label: "Casque audio", amount: 129, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
  },
} satisfies Meta<typeof PurchaseRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Foreign: Story = { args: { purchase: { id: "p", date: "2026-06-10", label: "Licence", amount: 99, currency: "USD", scope: "perso", categoryId: "loisirs", notes: "" } } };
