import { z } from "zod";

const optionalDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : new Date(value)))
  .pipe(z.date().optional());

export const vaccinationSchema = z.object({
  vaccineName: z.string().trim().min(1, "请填写疫苗名称"),
  vaccinationDate: z.string().trim().min(1, "请选择接种日期").transform((value) => new Date(value)),
  nextDueDate: optionalDate,
  notes: z.string().trim().optional()
});
