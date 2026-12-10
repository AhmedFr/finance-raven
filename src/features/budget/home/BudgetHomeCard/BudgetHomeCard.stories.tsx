import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BudgetHomeCard } from "./BudgetHomeCard";

const meta = {
  title: "Budget/BudgetHomeCard",
  component: BudgetHomeCard,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof BudgetHomeCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
