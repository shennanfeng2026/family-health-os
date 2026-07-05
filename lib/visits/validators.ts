import { z } from "zod";

export const medicalVisitSchema = z.object({
  visitDate: z.string().trim().min(1, "请选择就诊日期").transform((value) => new Date(value)),
  hospital: z.string().trim().optional(),
  department: z.string().trim().optional(),
  doctor: z.string().trim().optional(),
  chiefComplaint: z.string().trim().optional(),
  diagnosis: z.string().trim().optional(),
  treatmentPlan: z.string().trim().optional(),
  notes: z.string().trim().optional()
});
