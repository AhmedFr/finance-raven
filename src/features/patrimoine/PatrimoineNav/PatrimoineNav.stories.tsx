import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { PatrimoineNav } from "./PatrimoineNav";

const meta = {
  title: "Patrimoine/PatrimoineNav",
  component: PatrimoineNav,
  decorators: [(Story) => <MemoryRouter initialEntries={["/patrimoine"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof PatrimoineNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
