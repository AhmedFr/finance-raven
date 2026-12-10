import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BudgetRoutes } from "./BudgetRoutes";

const meta = {
  title: "Budget/BudgetRoutes",
  component: BudgetRoutes,
  decorators: [(Story) => <MemoryRouter initialEntries={["/"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof BudgetRoutes>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
