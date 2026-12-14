import { z } from "zod";

// Create Equipment
export const equipmentSchema = z.object({
  contractorId: z
    .number({ message: "contractorRequired" })
    .min(1, "contractorRequired"),
  equipmentTypeId: z
    .number({ message: "equipmentTypeRequired" })
    .min(1, "equipmentTypeRequired"),
  model: z.string().optional(),
  plateNumber: z.string().optional(),
  hourlyPrice: z
    .number({ message: "hourRateMustBePositive" })
    .gt(0, "hourRateMustBePositive"),
  notes: z.string().optional(),
  project_id: z.number().optional(),
});

export const createEquipmentSchema = (requireProject: boolean) =>
  requireProject
    ? equipmentSchema.extend({
        project_id: z
          .number({ message: "projectRequired" })
          .min(1, "projectRequired"),
      })
    : equipmentSchema;

// Update Equipment
export const updateEquipmentSchema = equipmentSchema.pick({
  hourlyPrice: true,
  model: true,
  plateNumber: true,
  notes: true,
});