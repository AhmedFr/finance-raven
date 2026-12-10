import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ExpensesScreen } from "./ExpensesScreen";

const meta = {
  title: "Expenses/ExpensesScreen",
  component: ExpensesScreen,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof ExpensesScreen>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
