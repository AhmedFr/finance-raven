import type { Meta, StoryObj } from "@storybook/react-vite";
import { MemoryRouter } from "react-router";
import { TabDock } from "./TabDock";

const badges = { deadlinesOverdue: 0, toClassify: 0, toDistribute: 0, controlTodo: 0 };

const meta = {
  title: "Components/TabDock",
  component: TabDock,
  args: { badges },
  decorators: [(Story, { parameters }) => <MemoryRouter initialEntries={[parameters.route ?? "/"]}><div style={{ height: 120 }}><Story /></div></MemoryRouter>],
} satisfies Meta<typeof TabDock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithBadges: Story = { args: { badges: { ...badges, deadlinesOverdue: 2, controlTodo: 3 } } };

export const BasculeActive: Story = { parameters: { route: "/bascule/calendrier" } };

export const MoreActive: Story = { parameters: { route: "/patrimoine" } };
