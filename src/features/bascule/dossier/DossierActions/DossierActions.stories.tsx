import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { DossierActions } from "./DossierActions";

const meta = {
  title: "Bascule/Dossier/DossierActions",
  component: DossierActions,
  args: { onPrint: fn(), onDownloadZip: fn() },
} satisfies Meta<typeof DossierActions>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Busy: Story = { args: { busy: true } };
