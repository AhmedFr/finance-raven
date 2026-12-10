import type { Meta, StoryObj } from "@storybook/react-vite";
import { RepaymentList } from "./RepaymentList";

const meta = {
  title: "Budget/RepaymentList",
  component: RepaymentList,
  args: { repayments: [{ id: "a", date: "2026-01-05", amount: 150, transactionId: null }], onRemove: () => {} },
} satisfies Meta<typeof RepaymentList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { repayments: [] } };
