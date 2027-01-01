import type { PlanGoal } from "../../../domain/plan/plan.types";

export interface GoalListProps {
  year: number;
  goals: PlanGoal[];
}
