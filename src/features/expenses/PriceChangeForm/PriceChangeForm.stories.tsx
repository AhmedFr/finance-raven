import type { Meta, StoryObj } from "@storybook/react-vite";
import { PriceChangeForm } from "./PriceChangeForm";

const meta = {
  title: "Expenses/PriceChangeForm",
  component: PriceChangeForm,
  args: {
    subscription: {
      id: "s1", label: "Stockage cloud", scope: "pro", categoryId: "logiciels-services", endDate: null,
      prices: [{ id: "p1", from: "2025-01-01", amount: 10, currency: "EUR", period: "mensuel", planLabel: "1 To" }],
    },
    today: "2026-10-09",
    onSubmit: () => undefined,
    onCancel: () => undefined,
  },
} satisfies Meta<typeof PriceChangeForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AfterEnd: Story = {
  args: {
    subscription: {
      id: "s2", label: "Streaming vidéo", scope: "perso", categoryId: "loisirs", endDate: "2026-10-31",
      prices: [{ id: "p2", from: "2025-01-01", amount: 12, currency: "EUR", period: "mensuel", planLabel: null }],
    },
    today: "2026-10-09",
  },
};
