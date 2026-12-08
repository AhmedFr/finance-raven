import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { BasculeNav } from "./BasculeNav";

const meta = {
  title: "Bascule/BasculeNav",
  component: BasculeNav,
  decorators: [(Story) => <MemoryRouter initialEntries={["/bascule/calendrier"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof BasculeNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
