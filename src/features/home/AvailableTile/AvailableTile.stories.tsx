import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { AvailableTile } from "./AvailableTile";


const meta = {
  title: "Accueil/AvailableTile",
  component: AvailableTile,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof AvailableTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { available: { accountsTotal: 10000, reserved: 3000, allocated: 2000, available: 5000 }, loaded: true } };
