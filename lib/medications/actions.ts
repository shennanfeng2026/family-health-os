"use server";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { generateAiResponse, generateAiText, supportsDirectFileUnderstanding } from "@/lib/ai/openai";
import { prisma } from "@/lib/db/prisma";
import { saveUploadedFile } from "@/lib/files/storage";
import { medicationSchema } from "@/lib/medications/validators";

export type MedicationActionState = {
  error?: string;
  success?: string;
};

export async function createMedicationRecord(
  memberId: string,
  _: MedicationActionState,
  formData: FormData
): Promise<MedicationActionState> {
  const hasCustomStartDate = String(formData.get("startDate") ?? "").trim().length > 0;
  const parsed = medicationSchema.safeParse({
    medicineName: String(formData.get("medicineName") ?? ""),
    dosage: String(formData.get("dosage") ?? ""),
    frequency: String(formData.get("frequency") ?? ""),
    startDate: String(formData.get("startDate") ?? ""),
    endDate: String(formData.get("endDate") ?? ""),
    notes: String(formData.get("notes") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "用药记录不完整" };
  }

  await prisma.medicationRecord.create({
    data: {
      ...parsed.data,
      memberId,
      isActive: !parsed.data.endDate || parsed.data.endDate >= new Date()
    }
  });

  if (hasCustomStartDate) {
    await prisma.reminder.create({
      data: {
        memberId,
        type: "MEDICATION",
        title: `${parsed.data.medicineName} 用药提醒`,
        description: [parsed.data.dosage, parsed.data.frequency].filter(Boolean).join(" · ") || parsed.data.notes,
        remindAt: parsed.data.startDate
      }
    });
  }

  revalidatePath("/");
  revalidatePath("/reminders");
  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/medications`);
  return {};
}

type ParsedMedication = {
  medicineName?: string;
  startDate?: string;
  endDate?: string;
  notes?: string;
};

export async function importMedicationsFromFile(
  memberId: string,
  _: MedicationActionState,
  formData: FormData
): Promise<MedicationActionState> {
  const file = formData.get("medicationFile");
  const pastedText = String(formData.get("medicationText") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) {
    return { error: "请上传药盒、处方、用药清单或截图" };
  }

  try {
    const savedFile = await saveUploadedFile(file, "medications");
    await prisma.fileAsset.create({
      data: {
        ...savedFile,
        memberId
      }
    });

    let text: string;
    if (pastedText) {
      text = await generateAiText(`${buildMedicationImportPrompt()}\n\n用药资料文字：\n${pastedText}`, { json: true });
    } else {
      if (!supportsDirectFileUnderstanding()) {
        return { error: "当前模型路由不支持直接读取图片/PDF。请先 OCR 或复制文字，再粘贴到“用药资料文字 / OCR 结果”里。" };
      }

      const bytes = await readFile(path.join(process.cwd(), savedFile.path));
      const fileData = `data:${savedFile.mimeType};base64,${bytes.toString("base64")}`;
      const content =
        savedFile.mimeType === "application/pdf"
          ? [
              { type: "input_text", text: buildMedicationImportPrompt() },
              { type: "input_file", filename: savedFile.originalName, file_data: fileData }
            ]
          : [
              { type: "input_text", text: buildMedicationImportPrompt() },
              { type: "input_image", image_url: fileData }
            ];

      text = await generateAiResponse([{ role: "user", content }]);
    }

    const records = parseImportedMedications(text);
    if (records.length === 0) {
      return { error: "没有识别到可保存的药品名称" };
    }

    let createdCount = 0;
    for (const record of records) {
      const medicineName = record.medicineName?.trim();
      if (!medicineName) continue;

      const startDate = parseDate(record.startDate) ?? new Date();
      const endDate = parseDate(record.endDate);
      await prisma.medicationRecord.create({
        data: {
          memberId,
          medicineName,
          dosage: "按说明/医嘱",
          frequency: "按说明/医嘱",
          startDate,
          endDate,
          isActive: !endDate || endDate >= new Date(),
          notes: record.notes
        }
      });
      createdCount += 1;
    }

    if (createdCount === 0) {
      return { error: "识别结果缺少药品名称，暂未写入记录" };
    }

    revalidatePath("/");
    revalidatePath("/files");
    revalidatePath(`/members/${memberId}`);
    revalidatePath(`/members/${memberId}/medications`);
    return { success: `已识别并保存 ${createdCount} 条用药记录` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "用药资料解析失败" };
  }
}

function buildMedicationImportPrompt() {
  return `
请从药盒、处方、用药清单、购药记录或截图中提取药品名称，并只返回 JSON，不要返回 Markdown。

JSON 字段：
{
  "records": [
    {
      "medicineName": "药品名称",
      "startDate": "YYYY-MM-DD",
      "endDate": "YYYY-MM-DD",
      "notes": "原文中能看到的规格、用途、医嘱或其他备注"
    }
  ]
}

要求：
1. 重点只提取药品名称；剂量和频率不确定时不要猜测。
2. 不进行医疗诊断，不建议用药，不判断是否适合服用。
3. 日期无法识别时填 null。
4. 同一个药品只返回一次。
`;
}

function parseImportedMedications(text: string): ParsedMedication[] {
  const jsonText = text.match(/```json\s*([\s\S]*?)```/)?.[1] ?? text.match(/```\s*([\s\S]*?)```/)?.[1] ?? text;
  const start = jsonText.indexOf("{");
  const end = jsonText.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI 没有返回可解析的用药 JSON");
  }
  const parsed = JSON.parse(jsonText.slice(start, end + 1)) as { records?: ParsedMedication[] };
  return Array.isArray(parsed.records) ? parsed.records : [];
}

function parseDate(value?: string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
