import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { StartChecklist } from "./StartChecklist";

const meta = {
  title: "Guide/StartChecklist",
  component: StartChecklist,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof StartChecklist>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
