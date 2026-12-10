import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BudgetEmpty } from "./BudgetEmpty";

const meta = {
  title: "Budget/BudgetEmpty",
  component: BudgetEmpty,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof BudgetEmpty>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
