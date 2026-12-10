import type { Meta, StoryObj } from "@storybook/react-vite";
import { makeBudgetMonth } from "../budgetMonth.fixtures";
import { BudgetSummary } from "./BudgetSummary";

const meta = { title: "Budget/BudgetSummary", component: BudgetSummary, args: { budget: makeBudgetMonth({ total: 420.3, totalTarget: 900, totalAvg3: 510, totalAvg12: 480 }) } } satisfies Meta<typeof BudgetSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OverTarget: Story = { args: { budget: makeBudgetMonth({ total: 1000, totalTarget: 900 }) } };
export const NoTarget: Story = { args: { budget: makeBudgetMonth({ total: 12 }) } };
