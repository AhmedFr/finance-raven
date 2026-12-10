import type { Meta, StoryObj } from "@storybook/react-vite";
import { ASSET_FIXTURE } from "../testing/patrimoineFixtures";
import { AssetDetailsForm } from "./AssetDetailsForm";

const meta = { title: "Patrimoine/AssetDetailsForm", component: AssetDetailsForm, args: { asset: ASSET_FIXTURE, onSave: () => {} } } satisfies Meta<typeof AssetDetailsForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
