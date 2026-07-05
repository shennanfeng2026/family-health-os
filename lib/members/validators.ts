import { BloodType, Gender, Relationship } from "@prisma/client";
import { z } from "zod";

const optionalNumber = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : Number(value)))
  .pipe(z.number().positive().optional());

const optionalDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : new Date(value)))
  .pipe(z.date().optional());

export const memberSchema = z.object({
  name: z.string().trim().min(1, "请填写姓名"),
  gender: z.nativeEnum(Gender),
  birthDate: optionalDate,
  bloodType: z.nativeEnum(BloodType),
  heightCm: optionalNumber,
  weightKg: optionalNumber,
  phone: z.string().trim().optional(),
  relationship: z.nativeEnum(Relationship)
});

export type MemberFormInput = z.infer<typeof memberSchema>;
