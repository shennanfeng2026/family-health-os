import { InsuranceStatus, InsuranceType } from "@prisma/client";
import { z } from "zod";

const optionalDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : new Date(value)))
  .pipe(z.date().optional());

const optionalNumber = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : Number(value)))
  .pipe(z.number().nonnegative().optional());

export const insurancePolicySchema = z.object({
  policyName: z.string().trim().min(1, "请填写保单名称"),
  insuranceCompany: z.string().trim().optional(),
  insuranceType: z.nativeEnum(InsuranceType),
  policyHolder: z.string().trim().optional(),
  insuredPerson: z.string().trim().optional(),
  beneficiary: z.string().trim().optional(),
  policyNumber: z.string().trim().optional(),
  effectiveDate: optionalDate,
  expiryDate: optionalDate,
  nextPremiumDueDate: optionalDate,
  paymentMethod: z.string().trim().optional(),
  annualPremium: optionalNumber,
  coverageAmount: optionalNumber,
  status: z.nativeEnum(InsuranceStatus),
  notes: z.string().trim().optional()
});
