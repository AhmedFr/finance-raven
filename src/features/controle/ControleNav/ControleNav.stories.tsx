import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ControleNav } from "./ControleNav";

const meta = {
  title: "Controle/ControleNav",
  component: ControleNav,
  decorators: [(Story) => <MemoryRouter initialEntries={["/controle"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof ControleNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
