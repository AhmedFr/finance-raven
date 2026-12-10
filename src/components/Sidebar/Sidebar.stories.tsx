import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect } from "react";
import { MemoryRouter } from "react-router";
import { useSidebarPrefs } from "../../app/navigation";
import { INITIAL_STATUS, instanceStatusStore } from "../../instance/status/instanceStatus.store";
import { Sidebar } from "./Sidebar";
import { SIDEBAR_STORY_BADGES, SIDEBAR_STORY_NO_BADGES } from "./Sidebar.stories.constants";

interface StoryArgs { route: string; collapsed: boolean; instance: boolean; withBadges: boolean }

function SidebarStory({ route, collapsed, instance, withBadges }: StoryArgs) {
  useEffect(() => {
    useSidebarPrefs.setState({ collapsed });
    instanceStatusStore.setState(instance ? { ...INITIAL_STATUS, mode: "instance", sync: "saved", user: { email: "owner@example.test" } } : { ...INITIAL_STATUS });
  }, [collapsed, instance]);
  return (
    <MemoryRouter initialEntries={[route]}>
      <Sidebar badges={withBadges ? SIDEBAR_STORY_BADGES : SIDEBAR_STORY_NO_BADGES} />
    </MemoryRouter>
  );
}

const meta = {
  title: "Components/Sidebar",
  component: SidebarStory,
  args: { route: "/", collapsed: false, instance: false, withBadges: false },
} satisfies Meta<typeof SidebarStory>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {};
export const Collapsed: Story = { args: { collapsed: true } };
export const WithBadges: Story = { args: { withBadges: true } };
export const InstanceMode: Story = { args: { instance: true, withBadges: true, route: "/bascule/simulateur" } };
