import { z } from "zod";

export const taskSchema = z.object({
  name: z.string().trim().min(1, "taskNameRequired"),
});

