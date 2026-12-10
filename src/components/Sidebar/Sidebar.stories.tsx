import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { Sidebar } from "./Sidebar";

const meta = {
  title: "Components/Sidebar",
  component: Sidebar,
  decorators: [(Story, { parameters }) => <MemoryRouter initialEntries={[parameters.route ?? "/"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PatrimoineBiens: Story = { parameters: { route: "/patrimoine/biens" } };
