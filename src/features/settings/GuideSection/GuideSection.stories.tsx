import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { GuideSection } from "./GuideSection";

const meta = {
  title: "Settings/GuideSection",
  component: GuideSection,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof GuideSection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
