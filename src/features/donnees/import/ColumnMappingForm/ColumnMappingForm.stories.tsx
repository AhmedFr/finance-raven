import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColumnMappingForm } from "./ColumnMappingForm";

const bytes = new TextEncoder().encode("Jour;Opération;Débit;Crédit;Solde\n01.11.2026;CB;12,50;;100,00\n");
const meta = {
  title: "Donnees/ColumnMappingForm",
  component: ColumnMappingForm,
  args: { bytes, message: null, onSubmit: () => {}, onCancel: () => {} },
} satisfies Meta<typeof ColumnMappingForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
