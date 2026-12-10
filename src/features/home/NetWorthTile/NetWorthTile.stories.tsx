import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { NetWorthTile } from "./NetWorthTile";
import { netWorthFixture } from "../testing";

const meta = {
  title: "Accueil/NetWorthTile",
  component: NetWorthTile,
  decorators: [(Story) => <MemoryRouter><Story /></MemoryRouter>],
} satisfies Meta<typeof NetWorthTile>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { netWorth: netWorthFixture(), loaded: true } };
