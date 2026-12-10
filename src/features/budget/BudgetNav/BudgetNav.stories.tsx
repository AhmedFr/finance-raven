import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BudgetNav } from "./BudgetNav";

const meta = {
  title: "Budget/BudgetNav",
  component: BudgetNav,
  decorators: [(Story) => <MemoryRouter initialEntries={["/budget"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof BudgetNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
