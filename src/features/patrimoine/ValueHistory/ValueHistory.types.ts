import type { AssetValue } from "../../../domain/assets";

export interface ValueHistoryProps {
  values: AssetValue[];
  onRemove: (valueId: string) => void;
}
