import { z } from "zod";

const optionalDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : new Date(value)))
  .pipe(z.date().optional());

export const medicationSchema = z.object({
  medicineName: z.string().trim().min(1, "请填写药品名称"),
  dosage: z
    .string()
    .trim()
    .transform((value) => value || "按说明/医嘱"),
  frequency: z
    .string()
    .trim()
    .transform((value) => value || "按说明/医嘱"),
  startDate: z
    .string()
    .trim()
    .transform((value) => (value ? new Date(value) : new Date())),
  endDate: optionalDate,
  notes: z.string().trim().optional()
});
