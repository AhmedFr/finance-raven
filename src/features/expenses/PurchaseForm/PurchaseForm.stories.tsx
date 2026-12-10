import type { Meta, StoryObj } from "@storybook/react-vite";
import { PurchaseForm } from "./PurchaseForm";

const meta = {
  title: "Expenses/PurchaseForm",
  component: PurchaseForm,
  args: { initial: null, defaultDate: "2026-06-15", onSubmit: () => {}, onCancel: () => {} },
} satisfies Meta<typeof PurchaseForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Edit: Story = {
  args: {
    initial: { id: "p", date: "2026-06-10", label: "Casque audio", amount: 129, currency: "EUR", scope: "pro", categoryId: "materiel", notes: "" },
    onDelete: () => {},
  },
};
