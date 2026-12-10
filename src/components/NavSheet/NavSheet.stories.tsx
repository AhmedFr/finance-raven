import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { NavSheet } from "./NavSheet";

const meta = {
  title: "Components/NavSheet",
  component: NavSheet,
  args: { open: true, onClose: () => undefined },
  decorators: [(Story, { parameters }) => <MemoryRouter initialEntries={[parameters.route ?? "/"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof NavSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OnDettes: Story = { parameters: { route: "/budget/dettes" } };
