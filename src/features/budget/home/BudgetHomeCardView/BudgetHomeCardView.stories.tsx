import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BudgetHomeCardView } from "./BudgetHomeCardView";

const meta = {
  title: "Budget/BudgetHomeCardView",
  component: BudgetHomeCardView,
  args: { total: 420.3, target: 900, toClassify: 3, hasAccounts: true },
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof BudgetHomeCardView>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoTarget: Story = { args: { target: null } };
export const NoAccount: Story = { args: { hasAccounts: false } };
