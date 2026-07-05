import {
  HealthProfileCertainty,
  HealthProfileFrequency,
  HealthProfileSeverity,
  HealthProfileSource,
  HealthProfileTimePrecision,
  HealthProfileType
} from "@prisma/client";
import { z } from "zod";

const optionalDate = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : new Date(value)))
  .pipe(z.date().optional());

export const healthProfileEntrySchema = z.object({
  type: z.nativeEnum(HealthProfileType),
  title: z.string().trim().min(1, "请填写标题"),
  description: z.string().trim().min(1, "请填写详情"),
  occurredAt: optionalDate,
  approximateTime: z.string().trim().optional(),
  certainty: z.nativeEnum(HealthProfileCertainty).default("UNCERTAIN"),
  source: z.nativeEnum(HealthProfileSource).default("UNKNOWN"),
  timePrecision: z.nativeEnum(HealthProfileTimePrecision).default("UNKNOWN"),
  severity: z.nativeEnum(HealthProfileSeverity).default("UNKNOWN"),
  frequency: z.nativeEnum(HealthProfileFrequency).default("UNKNOWN"),
  relatedPeople: z.string().trim().optional()
});
