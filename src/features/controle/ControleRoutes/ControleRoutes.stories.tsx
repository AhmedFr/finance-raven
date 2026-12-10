import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { ControleRoutes } from "./ControleRoutes";

const meta = {
  title: "Controle/ControleRoutes",
  component: ControleRoutes,
  decorators: [(Story) => <MemoryRouter initialEntries={["/"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof ControleRoutes>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
