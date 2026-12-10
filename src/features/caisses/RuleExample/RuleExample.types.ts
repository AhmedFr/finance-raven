import type { ExampleResult } from "../SplitRuleScreen/SplitRuleScreen.types";

export interface RuleExampleProps {
  gross: string;
  onGross: (value: string) => void;
  result: ExampleResult;
}
