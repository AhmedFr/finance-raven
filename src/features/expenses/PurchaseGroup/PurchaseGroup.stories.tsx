import type { Meta, StoryObj } from "@storybook/react-vite";
import { PurchaseGroup } from "./PurchaseGroup";

const meta = {
  title: "Expenses/PurchaseGroup",
  component: PurchaseGroup,
  args: {
    fx: { USD: 0.87, GBP: 1.17, CHF: 1.07 },
    onOpen: () => {},
    group: {
      monthIndex: 2026 * 12 + 5,
      label: "juin 2026",
      total: 179,
      purchases: [
        { id: "a", date: "2026-06-12", label: "Casque audio", amount: 129, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
        { id: "b", date: "2026-06-10", label: "Livre", amount: 50, currency: "EUR", scope: "perso", categoryId: "loisirs", notes: "" },
      ],
    },
  },
} satisfies Meta<typeof PurchaseGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
