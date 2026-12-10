import type { Meta, StoryObj } from "@storybook/react-vite";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetEditPanel } from "./AssetEditPanel";

const meta = {
  title: "Patrimoine/AssetEditPanel",
  component: AssetEditPanel,
  args: { asset: ASSET_FIXTURE, today: "2026-12-15", onDeleted: () => {}, onNotify: () => {} },
} satisfies Meta<typeof AssetEditPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
