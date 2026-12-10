import type { AssetValueInput } from "../../../domain/assets";

export interface ValueFormProps {
  today: string;
  onAdd: (input: AssetValueInput) => boolean;
}
