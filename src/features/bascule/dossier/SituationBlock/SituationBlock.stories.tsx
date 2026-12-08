import type { Meta, StoryObj } from "@storybook/react-vite";
import { SituationBlock } from "./SituationBlock";

const meta = {
  title: "Bascule/Dossier/SituationBlock",
  component: SituationBlock,
  args: {
    lines: [
      { label: "Activité", value: "BNC libéral" },
      { label: "Date de création", value: "1 mars 2026" },
      { label: "Déclaration URSSAF", value: "Mensuelle" },
      { label: "Régime de TVA", value: "Franchise en base de TVA (seuil 37 500 €)" },
      { label: "Activité déclarée", value: "Formation (BNC prestation intellectuelle) : Déclarée" },
    ],
  },
} satisfies Meta<typeof SituationBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
