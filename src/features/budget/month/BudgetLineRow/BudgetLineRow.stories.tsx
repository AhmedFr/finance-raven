import type { Meta, StoryObj } from "@storybook/react-vite";
import { makeLine } from "../budgetMonth.fixtures";
import { BudgetLineRow } from "./BudgetLineRow";

const meta = { title: "Budget/BudgetLineRow", component: BudgetLineRow, args: { line: makeLine({ avg3: 55, avg12: 48 }) } } satisfies Meta<typeof BudgetLineRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OverTarget: Story = { args: { line: makeLine({ actual: 340 }) } };
export const NoTarget: Story = { args: { line: makeLine({ target: null }) } };
