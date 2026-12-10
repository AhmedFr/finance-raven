import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ControlSection } from "./ControlSection";

const meta = {
  title: "Settings/ControlSection",
  component: ControlSection,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof ControlSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
