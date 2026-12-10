import type { Deadline } from "../../../domain/dashboard";

export interface DeadlineGroup {
  key: string;
  label: string;
  deadlines: Deadline[];
}
