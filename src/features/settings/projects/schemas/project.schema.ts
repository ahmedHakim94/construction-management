import { z } from "zod";

export const projectSchema = z.object({
  name: z.string().trim().min(1, "projectNameRequired"),
  address: z.string().trim().min(1, "addressRequired"),
});

