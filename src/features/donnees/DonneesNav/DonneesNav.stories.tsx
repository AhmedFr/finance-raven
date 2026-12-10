import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { DonneesNav } from "./DonneesNav";

const meta = {
  title: "Donnees/DonneesNav",
  component: DonneesNav,
  decorators: [(Story) => <MemoryRouter initialEntries={["/donnees/comptes"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof DonneesNav>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
