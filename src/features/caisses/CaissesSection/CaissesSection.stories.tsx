import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { CaissesSection } from "./CaissesSection";

const meta = {
  title: "Settings/CaissesSection",
  component: CaissesSection,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof CaissesSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
