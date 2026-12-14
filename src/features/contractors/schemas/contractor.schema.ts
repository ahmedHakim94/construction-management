import { z } from "zod";

const PHONE_ALLOWED_CHARS = /^\+?[\d\s-]+$/;

export const isValidContractorPhone = (value: string) => {
  const trimmed = value.trim();
  if (!PHONE_ALLOWED_CHARS.test(trimmed)) return false;
  const digitCount = trimmed.replace(/\D/g, "").length;
  return digitCount >= 7 && digitCount <= 15;
};

export const contractorEquipmentSchema = z.object({
  id: z.number().optional(),

  equipmentTypeId: z
    .number({
      message: "equipmentTypeRequired",
    })
    .min(1, "equipmentTypeRequired"),

  model: z.string().optional(),
  plateNumber: z.string().optional(),

  hourlyPrice: z
    .number({
      message: "hourRateMustBePositive",
    })
    .gt(0, "hourRateMustBePositive"),
  notes: z.string().optional(),
});

export const contractorSchema = z.object({
  project_id: z.number().optional(),
  name: z.string().trim().min(2, "contractorNameRequired"),
  phone: z
    .string()
    .trim()
    .min(1, "contractorPhoneRequired")
    .refine(isValidContractorPhone, "contractorPhoneInvalid"),
  notes: z.string(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
  equipment: z.array(contractorEquipmentSchema),
});

export const createContractorSchema = (requireProject: boolean) =>
  requireProject
    ? contractorSchema.extend({
        project_id: z
          .number({ message: "projectRequired" })
          .min(1, "projectRequired"),
      })
    : contractorSchema;
