import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { UnlinkedExpensesInfo } from "./UnlinkedExpensesInfo";

const meta = {
  title: "Budget/UnlinkedExpensesInfo",
  component: UnlinkedExpensesInfo,
  args: { count: 2 },
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof UnlinkedExpensesInfo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
