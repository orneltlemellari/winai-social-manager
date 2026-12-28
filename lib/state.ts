import { z } from "zod";
import { profile, week } from "./planner";
export const draft = z.object({
  brief: profile,
  week,
  source: z.enum(["offline", "AI"]),
});
export type Draft = z.infer<typeof draft>;
