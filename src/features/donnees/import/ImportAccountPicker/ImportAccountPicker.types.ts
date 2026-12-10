import type { Currency } from "../../../../domain/model.types";
import type { Account } from "../../../../domain/statements/statements.types";
import type { GroupChoice } from "../flow/importFlow.types";

export interface ImportAccountPickerProps {
  currency: Currency;
  accounts: Account[];
  choice: GroupChoice;
  onChange: (choice: GroupChoice) => void;
}
