import { z } from "zod";

const requiredDate = z.string().trim().min(1, "请选择体检日期").transform((value) => new Date(value));

const optionalNumber = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : Number(value)))
  .pipe(z.number().optional());

const optionalInteger = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : Number(value)))
  .pipe(z.number().int().positive().optional());

export const physicalExamSchema = z.object({
  examDate: requiredDate,
  heightCm: optionalNumber,
  weightKg: optionalNumber,
  systolicBp: optionalInteger,
  diastolicBp: optionalInteger,
  fastingGlucose: optionalNumber,
  hba1c: optionalNumber,
  totalCholesterol: optionalNumber,
  triglycerides: optionalNumber,
  ldl: optionalNumber,
  hdl: optionalNumber,
  uricAcid: optionalNumber,
  liverFunction: z.string().trim().optional(),
  kidneyFunction: z.string().trim().optional(),
  notes: z.string().trim().optional()
});
