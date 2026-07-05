"use server";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { generateAiResponse, generateAiText, supportsDirectFileUnderstanding } from "@/lib/ai/openai";
import { prisma } from "@/lib/db/prisma";
import { saveUploadedFile } from "@/lib/files/storage";
import { medicalVisitSchema } from "@/lib/visits/validators";

export type VisitActionState = {
  error?: string;
  success?: string;
};

export async function createMedicalVisit(
  memberId: string,
  _: VisitActionState,
  formData: FormData
): Promise<VisitActionState> {
  const parsed = medicalVisitSchema.safeParse({
    visitDate: String(formData.get("visitDate") ?? ""),
    hospital: String(formData.get("hospital") ?? ""),
    department: String(formData.get("department") ?? ""),
    doctor: String(formData.get("doctor") ?? ""),
    chiefComplaint: String(formData.get("chiefComplaint") ?? ""),
    diagnosis: String(formData.get("diagnosis") ?? ""),
    treatmentPlan: String(formData.get("treatmentPlan") ?? ""),
    notes: String(formData.get("notes") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "就诊信息不完整" };
  }

  try {
    const files = formData.getAll("attachments").filter((value): value is File => value instanceof File && value.size > 0);
    const savedFiles = await Promise.all(files.map((file) => saveUploadedFile(file, "visits")));

    await prisma.medicalVisit.create({
      data: {
        ...parsed.data,
        memberId,
        files: {
          create: savedFiles.map((file) => ({
            ...file,
            memberId
          }))
        }
      }
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "附件保存失败" };
  }

  revalidatePath("/");
  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/visits`);
  return {};
}

type ParsedVisit = {
  visitDate?: string;
  hospital?: string;
  department?: string;
  doctor?: string;
  chiefComplaint?: string;
  diagnosis?: string;
  treatmentPlan?: string;
  notes?: string;
};

export async function importMedicalVisitFromFile(
  memberId: string,
  _: VisitActionState,
  formData: FormData
): Promise<VisitActionState> {
  const file = formData.get("visitFile");
  const pastedText = String(formData.get("visitText") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) {
    return { error: "请上传病历、门诊记录、处方或检查单" };
  }

  try {
    const savedFile = await saveUploadedFile(file, "visits");
    let text: string;

    if (pastedText) {
      text = await generateAiText(`${buildVisitImportPrompt()}\n\n就诊资料文字：\n${pastedText}`, { json: true });
    } else {
      if (!supportsDirectFileUnderstanding()) {
        return { error: "当前模型路由不支持直接读取图片/PDF。请先 OCR 或复制文字，再粘贴到“就诊资料文字 / OCR 结果”里。" };
      }

      const bytes = await readFile(path.join(process.cwd(), savedFile.path));
      const fileData = `data:${savedFile.mimeType};base64,${bytes.toString("base64")}`;
      const content =
        savedFile.mimeType === "application/pdf"
          ? [
              { type: "input_text", text: buildVisitImportPrompt() },
              { type: "input_file", filename: savedFile.originalName, file_data: fileData }
            ]
          : [
              { type: "input_text", text: buildVisitImportPrompt() },
              { type: "input_image", image_url: fileData }
            ];

      text = await generateAiResponse([{ role: "user", content }]);
    }

    const parsed = parseImportedVisit(text);
    const visit = await prisma.medicalVisit.create({
      data: {
        memberId,
        visitDate: parseDate(parsed.visitDate) ?? new Date(),
        hospital: parsed.hospital,
        department: parsed.department,
        doctor: parsed.doctor,
        chiefComplaint: parsed.chiefComplaint,
        diagnosis: parsed.diagnosis,
        treatmentPlan: parsed.treatmentPlan,
        notes: [parsed.notes, !parseDate(parsed.visitDate) ? "资料中未识别到明确日期，已按上传日期保存。" : null].filter(Boolean).join("\n"),
        files: {
          create: {
            ...savedFile,
            memberId
          }
        }
      }
    });

    revalidatePath("/");
    revalidatePath("/files");
    revalidatePath(`/members/${memberId}`);
    revalidatePath(`/members/${memberId}/visits`);
    return { success: `已从上传资料生成就诊记录：${visit.hospital || visit.department || "就诊记录"}` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "就诊资料解析失败" };
  }
}

function buildVisitImportPrompt() {
  return `
请从门诊病历、处方、出院小结、检查单或就诊截图中提取一条就诊记录，并只返回 JSON，不要返回 Markdown。

JSON 字段：
{
  "visitDate": "YYYY-MM-DD",
  "hospital": "医院",
  "department": "科室",
  "doctor": "医生",
  "chiefComplaint": "主诉/就诊原因",
  "diagnosis": "诊断结果或医生结论",
  "treatmentPlan": "用药方案、处理方案、复查建议",
  "notes": "其他重要信息"
}

要求：
1. 不做医疗诊断，只整理原文信息。
2. 无法识别的字段填空字符串。
3. 日期尽量转换成 YYYY-MM-DD。
`;
}

function parseImportedVisit(text: string): ParsedVisit {
  const jsonText = text.match(/```json\s*([\s\S]*?)```/)?.[1] ?? text.match(/```\s*([\s\S]*?)```/)?.[1] ?? text;
  const start = jsonText.indexOf("{");
  const end = jsonText.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI 没有返回可解析的就诊 JSON");
  }
  return JSON.parse(jsonText.slice(start, end + 1)) as ParsedVisit;
}

function parseDate(value?: string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
