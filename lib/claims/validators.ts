import { z } from "zod";

const optionalNumber = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : Number(value)))
  .pipe(z.number().nonnegative().optional());

export const insuranceClaimSchema = z.object({
  incidentDate: z.string().trim().min(1, "请选择出险日期").transform((value) => new Date(value)),
  claimantName: z.string().trim().min(1, "请填写出险人"),
  insuranceCompany: z.string().trim().optional(),
  insuranceProduct: z.string().trim().optional(),
  requestedAmount: optionalNumber,
  paidAmount: optionalNumber,
  notes: z.string().trim().optional()
});
