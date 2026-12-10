import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { NavSheet } from "./NavSheet";

const badges = { deadlinesOverdue: 0, toClassify: 0, toDistribute: 0, controlTodo: 0 };

const meta = {
  title: "Components/NavSheet",
  component: NavSheet,
  args: { open: true, onClose: () => undefined, badges },
  decorators: [(Story, { parameters }) => <MemoryRouter initialEntries={[parameters.route ?? "/"]}><Story /></MemoryRouter>],
} satisfies Meta<typeof NavSheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithBadges: Story = { args: { badges: { deadlinesOverdue: 3, toClassify: 120, toDistribute: 1, controlTodo: 2 } } };

export const OnDettes: Story = { parameters: { route: "/budget/dettes" } };
