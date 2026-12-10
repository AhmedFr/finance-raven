import { z } from "zod";

export const guideStepIdSchema = z.enum(["start", "accounts", "caisses", "budget", "subscriptions", "notifications"]);

export const guideSchema = z.object({
  skippedSteps: z.array(guideStepIdSchema),
  checklistHidden: z.boolean(),
  tour: z.enum(["unseen", "later", "done"]),
  hiddenIntros: z.array(z.string()),
});
