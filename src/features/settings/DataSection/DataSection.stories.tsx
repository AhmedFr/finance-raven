import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { DataSection } from "./DataSection";

const meta = {
  title: "Settings/DataSection",
  component: DataSection,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof DataSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
