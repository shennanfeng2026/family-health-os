"use server";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { generateAiResponse, generateAiText, supportsDirectFileUnderstanding } from "@/lib/ai/openai";
import { prisma } from "@/lib/db/prisma";
import { saveUploadedFile } from "@/lib/files/storage";
import { vaccinationSchema } from "@/lib/vaccinations/validators";

export type VaccinationActionState = {
  error?: string;
  success?: string;
};

export async function createVaccinationRecord(
  memberId: string,
  _: VaccinationActionState,
  formData: FormData
): Promise<VaccinationActionState> {
  const parsed = vaccinationSchema.safeParse({
    vaccineName: String(formData.get("vaccineName") ?? ""),
    vaccinationDate: String(formData.get("vaccinationDate") ?? ""),
    nextDueDate: String(formData.get("nextDueDate") ?? ""),
    notes: String(formData.get("notes") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "疫苗记录不完整" };
  }

  await prisma.vaccinationRecord.create({
    data: {
      ...parsed.data,
      memberId
    }
  });

  if (parsed.data.nextDueDate) {
    await prisma.reminder.create({
      data: {
        memberId,
        type: "VACCINATION",
        title: `${parsed.data.vaccineName} 下次接种`,
        description: parsed.data.notes,
        remindAt: parsed.data.nextDueDate
      }
    });
  }

  revalidatePath("/");
  revalidatePath("/reminders");
  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/vaccinations`);
  return {};
}

type ParsedVaccination = {
  vaccineName?: string;
  vaccinationDate?: string;
  nextDueDate?: string;
  notes?: string;
};

export async function importVaccinationsFromFile(
  memberId: string,
  _: VaccinationActionState,
  formData: FormData
): Promise<VaccinationActionState> {
  const file = formData.get("vaccinationFile");
  const pastedText = String(formData.get("vaccinationText") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) {
    return { error: "请上传接种本照片、疫苗截图或 PDF" };
  }

  try {
    const savedFile = await saveUploadedFile(file, "vaccinations");
    await prisma.fileAsset.create({
      data: {
        ...savedFile,
        memberId
      }
    });

    let text: string;

    if (pastedText) {
      text = await generateAiText(`${buildVaccinationImportPrompt()}\n\n疫苗文字：\n${pastedText}`, { json: true });
    } else {
      if (!supportsDirectFileUnderstanding()) {
        return { error: "当前模型路由不支持直接读取图片/PDF。请先用手机或系统 OCR 识别后，把文字粘贴到“接种本文字 / OCR 结果”里。" };
      }

      const bytes = await readFile(path.join(process.cwd(), savedFile.path));
      const fileData = `data:${savedFile.mimeType};base64,${bytes.toString("base64")}`;
      const content =
        savedFile.mimeType === "application/pdf"
          ? [
              { type: "input_text", text: buildVaccinationImportPrompt() },
              { type: "input_file", filename: savedFile.originalName, file_data: fileData }
            ]
          : [
              { type: "input_text", text: buildVaccinationImportPrompt() },
              { type: "input_image", image_url: fileData }
            ];

      text = await generateAiResponse([{ role: "user", content }]);
    }

    const records = parseImportedVaccinations(text);
    if (records.length === 0) {
      return { error: "没有识别到可保存的疫苗记录" };
    }

    let createdCount = 0;
    for (const record of records) {
      if (!record.vaccineName || !record.vaccinationDate) continue;

      const vaccinationDate = parseDate(record.vaccinationDate);
      if (!vaccinationDate) continue;

      const nextDueDate = parseDate(record.nextDueDate);
      const vaccination = await prisma.vaccinationRecord.create({
        data: {
          memberId,
          vaccineName: record.vaccineName,
          vaccinationDate,
          nextDueDate,
          notes: record.notes
        }
      });

      if (vaccination.nextDueDate) {
        await prisma.reminder.create({
          data: {
            memberId,
            type: "VACCINATION",
            title: `${vaccination.vaccineName} 下次接种`,
            description: vaccination.notes,
            remindAt: vaccination.nextDueDate
          }
        });
      }

      createdCount += 1;
    }

    if (createdCount === 0) {
      return { error: "识别结果缺少疫苗名称或接种日期，暂未写入记录" };
    }

    revalidatePath("/");
    revalidatePath("/files");
    revalidatePath("/reminders");
    revalidatePath(`/members/${memberId}`);
    revalidatePath(`/members/${memberId}/vaccinations`);
    return { success: `已从文件中识别并保存 ${createdCount} 条疫苗记录` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "疫苗记录解析失败" };
  }
}

function buildVaccinationImportPrompt() {
  return `
请从儿童接种本、疫苗截图或 PDF 中提取疫苗接种记录，并只返回 JSON，不要返回 Markdown。

JSON 字段：
{
  "records": [
    {
      "vaccineName": "疫苗名称",
      "vaccinationDate": "YYYY-MM-DD",
      "nextDueDate": "YYYY-MM-DD",
      "notes": "剂次、批号、接种单位或无法结构化的信息"
    }
  ]
}

要求：
1. 只提取已经接种或明确预约的疫苗记录。
2. 无法识别日期时不要编造，可把原文放入 notes。
3. 日期尽量转换成 YYYY-MM-DD。
4. 不进行医疗诊断，不判断是否应该接种。
`;
}

function parseImportedVaccinations(text: string): ParsedVaccination[] {
  const jsonText = text.match(/```json\s*([\s\S]*?)```/)?.[1] ?? text.match(/```\s*([\s\S]*?)```/)?.[1] ?? text;
  const start = jsonText.indexOf("{");
  const end = jsonText.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI 没有返回可解析的疫苗 JSON");
  }
  const parsed = JSON.parse(jsonText.slice(start, end + 1)) as { records?: ParsedVaccination[] };
  return Array.isArray(parsed.records) ? parsed.records : [];
}

function parseDate(value?: string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
