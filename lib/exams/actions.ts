"use server";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { ReportType } from "@prisma/client";
import { generateAiResponse, generateAiText, supportsDirectFileUnderstanding } from "@/lib/ai/openai";
import { prisma } from "@/lib/db/prisma";
import { calculateBmi } from "@/lib/exams/calculations";
import { physicalExamSchema } from "@/lib/exams/validators";
import { saveUploadedFile } from "@/lib/files/storage";

export type ExamActionState = {
  error?: string;
  success?: string;
};

export async function createPhysicalExam(
  memberId: string,
  _: ExamActionState,
  formData: FormData
): Promise<ExamActionState> {
  const parsed = physicalExamSchema.safeParse({
    examDate: String(formData.get("examDate") ?? ""),
    heightCm: String(formData.get("heightCm") ?? ""),
    weightKg: String(formData.get("weightKg") ?? ""),
    systolicBp: String(formData.get("systolicBp") ?? ""),
    diastolicBp: String(formData.get("diastolicBp") ?? ""),
    fastingGlucose: String(formData.get("fastingGlucose") ?? ""),
    hba1c: String(formData.get("hba1c") ?? ""),
    totalCholesterol: String(formData.get("totalCholesterol") ?? ""),
    triglycerides: String(formData.get("triglycerides") ?? ""),
    ldl: String(formData.get("ldl") ?? ""),
    hdl: String(formData.get("hdl") ?? ""),
    uricAcid: String(formData.get("uricAcid") ?? ""),
    liverFunction: String(formData.get("liverFunction") ?? ""),
    kidneyFunction: String(formData.get("kidneyFunction") ?? ""),
    notes: String(formData.get("notes") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "体检信息不完整" };
  }

  await prisma.physicalExam.create({
    data: {
      ...parsed.data,
      bmi: calculateBmi(parsed.data.heightCm, parsed.data.weightKg),
      memberId
    }
  });

  revalidatePath("/");
  revalidatePath("/members");
  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/exams`);
  return {};
}

type ParsedExam = {
  examDate?: string;
  heightCm?: number | string | null;
  weightKg?: number | string | null;
  systolicBp?: number | string | null;
  diastolicBp?: number | string | null;
  fastingGlucose?: number | string | null;
  hba1c?: number | string | null;
  totalCholesterol?: number | string | null;
  triglycerides?: number | string | null;
  ldl?: number | string | null;
  hdl?: number | string | null;
  uricAcid?: number | string | null;
  liverFunction?: string | null;
  kidneyFunction?: string | null;
  notes?: string | null;
  summary?: string | null;
};

export async function importPhysicalExamFromFile(
  memberId: string,
  _: ExamActionState,
  formData: FormData
): Promise<ExamActionState> {
  const files = formData.getAll("examFile").filter((value): value is File => value instanceof File && value.size > 0);
  const pastedText = String(formData.get("examText") ?? "").trim();

  if (files.length === 0) {
    return { error: "请上传体检报告 PDF 或截图" };
  }

  try {
    const savedFiles = await Promise.all(files.map((file) => saveUploadedFile(file, "reports")));
    let text: string;

    if (pastedText) {
      text = await generateAiText(`${buildExamImportPrompt()}\n\n体检报告文字：\n${pastedText}`, { json: true });
    } else {
      if (!supportsDirectFileUnderstanding()) {
        return { error: "当前模型路由不支持直接读取图片/PDF。请先 OCR 或复制文字，再粘贴到“体检报告文字 / OCR 结果”里。" };
      }

      const fileInputs = await Promise.all(savedFiles.map(buildAiFileInput));
      const content = [{ type: "input_text", text: buildExamImportPrompt() }, ...fileInputs];

      text = await generateAiResponse([{ role: "user", content }]);
    }

    const parsed = parseImportedExam(text);
    const examDate = parseDate(parsed.examDate) ?? new Date();
    const heightCm = normalizeNumber(parsed.heightCm);
    const weightKg = normalizeNumber(parsed.weightKg);
    const exam = await prisma.physicalExam.create({
      data: {
        memberId,
        examDate,
        heightCm,
        weightKg,
        bmi: calculateBmi(heightCm, weightKg),
        systolicBp: normalizeInteger(parsed.systolicBp),
        diastolicBp: normalizeInteger(parsed.diastolicBp),
        fastingGlucose: normalizeNumber(parsed.fastingGlucose),
        hba1c: normalizeNumber(parsed.hba1c),
        totalCholesterol: normalizeNumber(parsed.totalCholesterol),
        triglycerides: normalizeNumber(parsed.triglycerides),
        ldl: normalizeNumber(parsed.ldl),
        hdl: normalizeNumber(parsed.hdl),
        uricAcid: normalizeNumber(parsed.uricAcid),
        liverFunction: parsed.liverFunction ?? undefined,
        kidneyFunction: parsed.kidneyFunction ?? undefined,
        notes: [parsed.notes, !parseDate(parsed.examDate) ? "报告中未识别到明确日期，已按上传日期保存。" : null].filter(Boolean).join("\n")
      }
    });

    await prisma.healthReport.create({
      data: {
        memberId,
        reportType: ReportType.PHYSICAL_EXAM,
        title: savedFiles[0]?.originalName.replace(/\.[^.]+$/, "") || "体检报告",
        reportDate: examDate,
        summary: parsed.summary ?? parsed.notes ?? undefined,
        reportText: pastedText || undefined,
        aiAnalysis: text,
        analyzedAt: new Date(),
        files: {
          create: savedFiles.map((file) => ({
            ...file,
            memberId
          }))
        }
      }
    });

    revalidatePath("/");
    revalidatePath("/files");
    revalidatePath("/reports");
    revalidatePath(`/members/${memberId}`);
    revalidatePath(`/members/${memberId}/exams`);
    revalidatePath(`/members/${memberId}/reports`);
    return { success: `已从报告生成 ${formatExamDate(exam.examDate)} 的体检记录` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "体检报告解析失败" };
  }
}

function buildExamImportPrompt() {
  return `
请从体检报告、化验单或体检截图中提取关键体检指标，并只返回 JSON，不要返回 Markdown。

JSON 字段：
{
  "examDate": "YYYY-MM-DD",
  "heightCm": 0,
  "weightKg": 0,
  "systolicBp": 0,
  "diastolicBp": 0,
  "fastingGlucose": 0,
  "hba1c": 0,
  "totalCholesterol": 0,
  "triglycerides": 0,
  "ldl": 0,
  "hdl": 0,
  "uricAcid": 0,
  "liverFunction": "肝功能相关指标或异常项原文",
  "kidneyFunction": "肾功能相关指标或异常项原文",
  "notes": "其他关键指标、异常项提示。不得诊断。",
  "summary": "报告摘要。必须包含：本分析仅供参考，不能替代专业医生意见。"
}

要求：
1. 不做医疗诊断，只整理报告原文和指标。
2. 无法识别的数值填 null，不要编造。
3. 数值只填数字，不要带单位。
4. 日期尽量转换成 YYYY-MM-DD。
`;
}

function parseImportedExam(text: string): ParsedExam {
  const jsonText = text.match(/```json\s*([\s\S]*?)```/)?.[1] ?? text.match(/```\s*([\s\S]*?)```/)?.[1] ?? text;
  const start = jsonText.indexOf("{");
  const end = jsonText.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI 没有返回可解析的体检 JSON");
  }
  return JSON.parse(jsonText.slice(start, end + 1)) as ParsedExam;
}

function normalizeNumber(value?: number | string | null) {
  if (value === undefined || value === null || value === "") return undefined;
  const number = Number(String(value).replaceAll(",", ""));
  return Number.isFinite(number) ? number : undefined;
}

function normalizeInteger(value?: number | string | null) {
  const number = normalizeNumber(value);
  return number === undefined ? undefined : Math.round(number);
}

function parseDate(value?: string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function formatExamDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

async function buildAiFileInput(file: Awaited<ReturnType<typeof saveUploadedFile>>) {
  const bytes = await readFile(path.join(process.cwd(), file.path));
  const fileData = `data:${file.mimeType};base64,${bytes.toString("base64")}`;
  return file.mimeType === "application/pdf"
    ? { type: "input_file", filename: file.originalName, file_data: fileData }
    : { type: "input_image", image_url: fileData };
}
