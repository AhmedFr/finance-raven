import type { StatusResult } from "../../../../domain/statuses/statuses.types";

export interface StatusResultBlockProps {
  result: StatusResult;
  best: boolean;
}
