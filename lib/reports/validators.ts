import { ReportType } from "@prisma/client";
import { z } from "zod";

export const healthReportSchema = z.object({
  reportType: z.nativeEnum(ReportType),
  title: z.string().trim().min(1, "请填写报告标题"),
  reportDate: z.string().trim().min(1, "请选择报告日期").transform((value) => new Date(value)),
  summary: z.string().trim().optional(),
  reportText: z.string().trim().optional()
});
