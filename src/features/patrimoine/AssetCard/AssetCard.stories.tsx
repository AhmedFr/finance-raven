import type { Meta, StoryObj } from "@storybook/react-vite";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetCard } from "./AssetCard";

const meta = { title: "Patrimoine/AssetCard", component: AssetCard, args: { asset: ASSET_FIXTURE, onOpen: () => {} } } satisfies Meta<typeof AssetCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
