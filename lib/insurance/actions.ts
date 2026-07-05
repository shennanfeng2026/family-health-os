"use server";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { InsuranceStatus, InsuranceType } from "@prisma/client";
import { generateAiResponse, generateAiText, supportsDirectFileUnderstanding } from "@/lib/ai/openai";
import { prisma } from "@/lib/db/prisma";
import { saveUploadedFile } from "@/lib/files/storage";
import { insurancePolicySchema } from "@/lib/insurance/validators";
import { insuranceStatusLabels, insuranceTypeLabels } from "@/lib/shared/labels";

export type InsurancePolicyActionState = {
  error?: string;
};

type ParsedPolicy = {
  policyName?: string;
  insuranceCompany?: string;
  insuranceType?: InsuranceType;
  policyHolder?: string;
  insuredPerson?: string;
  beneficiary?: string;
  policyNumber?: string;
  effectiveDate?: string;
  expiryDate?: string;
  nextPremiumDueDate?: string;
  paymentMethod?: string;
  annualPremium?: number;
  coverageAmount?: number;
  status?: InsuranceStatus;
  notes?: string;
  aiSummary?: string;
};

function parsePolicyForm(formData: FormData) {
  return insurancePolicySchema.safeParse({
    policyName: String(formData.get("policyName") ?? ""),
    insuranceCompany: String(formData.get("insuranceCompany") ?? ""),
    insuranceType: String(formData.get("insuranceType") ?? InsuranceType.OTHER),
    policyHolder: String(formData.get("policyHolder") ?? ""),
    insuredPerson: String(formData.get("insuredPerson") ?? ""),
    beneficiary: String(formData.get("beneficiary") ?? ""),
    policyNumber: String(formData.get("policyNumber") ?? ""),
    effectiveDate: String(formData.get("effectiveDate") ?? ""),
    expiryDate: String(formData.get("expiryDate") ?? ""),
    nextPremiumDueDate: String(formData.get("nextPremiumDueDate") ?? ""),
    paymentMethod: String(formData.get("paymentMethod") ?? ""),
    annualPremium: String(formData.get("annualPremium") ?? ""),
    coverageAmount: String(formData.get("coverageAmount") ?? ""),
    status: String(formData.get("status") ?? InsuranceStatus.UNKNOWN),
    notes: String(formData.get("notes") ?? "")
  });
}

export async function createInsurancePolicy(_: InsurancePolicyActionState, formData: FormData): Promise<InsurancePolicyActionState> {
  const parsed = parsePolicyForm(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "保单信息不完整" };
  }

  try {
    const files = formData.getAll("attachments").filter((value): value is File => value instanceof File && value.size > 0);
    const savedFiles = await Promise.all(files.map((file) => saveUploadedFile(file, "insurance")));

    const policy = await prisma.insurancePolicy.create({
      data: {
        ...parsed.data,
        files: {
          create: savedFiles.map((file) => ({
            ...file,
            memberId: "insurance"
          }))
        }
      }
    });

    await syncPremiumReminder(policy.id, parsed.data.policyName, parsed.data.nextPremiumDueDate, parsed.data.annualPremium, parsed.data.paymentMethod);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "保单保存失败" };
  }

  revalidatePath("/");
  revalidatePath("/insurance");
  return {};
}

export async function importInsurancePolicyFromFile(
  _: InsurancePolicyActionState,
  formData: FormData
): Promise<InsurancePolicyActionState> {
  const file = formData.get("policyFile");
  const pastedText = String(formData.get("policyText") ?? "").trim();

  if (!(file instanceof File) || file.size === 0) {
    return { error: "请上传保单 PDF 或截图" };
  }

  let policyId = "";

  try {
    const savedFile = await saveUploadedFile(file, "insurance");
    let text: string;

    if (pastedText) {
      text = await generateAiText(`${buildPolicyImportPrompt()}\n\n保单文字：\n${pastedText}`, { json: true });
    } else {
      if (!supportsDirectFileUnderstanding()) {
        return { error: "当前模型路由不支持直接读取 PDF/图片。请把 PDF 复制出的文字或 OCR 文字粘贴到“保单文字”里再解析。" };
      }

      const bytes = await readFile(path.join(process.cwd(), savedFile.path));
      const fileData = `data:${savedFile.mimeType};base64,${bytes.toString("base64")}`;
      const content =
        savedFile.mimeType === "application/pdf"
          ? [
              { type: "input_text", text: buildPolicyImportPrompt() },
              { type: "input_file", filename: savedFile.originalName, file_data: fileData }
            ]
          : [
              { type: "input_text", text: buildPolicyImportPrompt() },
              { type: "input_image", image_url: fileData }
            ];

      text = await generateAiResponse([{ role: "user", content }]);
    }
    const parsed = parseImportedPolicy(text);
    const policy = await prisma.insurancePolicy.create({
      data: {
        policyName: parsed.policyName || savedFile.originalName.replace(/\.[^.]+$/, ""),
        insuranceCompany: parsed.insuranceCompany,
        insuranceType: normalizeInsuranceType(parsed.insuranceType),
        policyHolder: parsed.policyHolder,
        insuredPerson: parsed.insuredPerson,
        beneficiary: parsed.beneficiary,
        policyNumber: parsed.policyNumber,
        effectiveDate: parseDate(parsed.effectiveDate),
        expiryDate: parseDate(parsed.expiryDate),
        nextPremiumDueDate: parseDate(parsed.nextPremiumDueDate),
        paymentMethod: parsed.paymentMethod,
        annualPremium: normalizeNumber(parsed.annualPremium),
        coverageAmount: normalizeNumber(parsed.coverageAmount),
        status: normalizeInsuranceStatus(parsed.status),
        notes: parsed.notes,
        aiSummary: parsed.aiSummary || text,
        analyzedAt: new Date(),
        files: {
          create: {
            ...savedFile,
            memberId: "insurance"
          }
        }
      }
    });

    await syncPremiumReminder(
      policy.id,
      policy.policyName,
      policy.nextPremiumDueDate ?? undefined,
      policy.annualPremium ?? undefined,
      policy.paymentMethod ?? undefined
    );
    policyId = policy.id;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "保单解析失败" };
  }

  revalidatePath("/");
  revalidatePath("/insurance");
  redirect(`/insurance/${policyId}`);
}

export async function updateInsurancePolicy(
  policyId: string,
  _: InsurancePolicyActionState,
  formData: FormData
): Promise<InsurancePolicyActionState> {
  const parsed = parsePolicyForm(formData);

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "保单信息不完整" };
  }

  try {
    const files = formData.getAll("attachments").filter((value): value is File => value instanceof File && value.size > 0);
    const savedFiles = await Promise.all(files.map((file) => saveUploadedFile(file, "insurance")));

    await prisma.insurancePolicy.update({
      where: { id: policyId },
      data: {
        ...parsed.data,
        files: {
          create: savedFiles.map((file) => ({
            ...file,
            memberId: "insurance"
          }))
        }
      }
    });

    await syncPremiumReminder(policyId, parsed.data.policyName, parsed.data.nextPremiumDueDate, parsed.data.annualPremium, parsed.data.paymentMethod);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "保单更新失败" };
  }

  revalidatePath("/");
  revalidatePath("/insurance");
  revalidatePath(`/insurance/${policyId}`);
  return {};
}

function buildPolicyImportPrompt() {
  return `
请从上传的保险保单 PDF 或截图中提取结构化信息，并只返回 JSON，不要返回 Markdown。

JSON 字段：
{
  "policyName": "保单名称",
  "insuranceCompany": "保险公司",
  "insuranceType": "MILLION_MEDICAL | CRITICAL_ILLNESS | ACCIDENT | TERM_LIFE | ANNUITY | EDUCATION | PENSION | AUTO | HOME_PROPERTY | OTHER",
  "policyHolder": "投保人",
  "insuredPerson": "被保人",
  "beneficiary": "受益人",
  "policyNumber": "保单号",
  "effectiveDate": "YYYY-MM-DD",
  "expiryDate": "YYYY-MM-DD",
  "nextPremiumDueDate": "YYYY-MM-DD",
  "paymentMethod": "缴费方式",
  "annualPremium": 0,
  "coverageAmount": 0,
  "status": "ACTIVE | EXPIRED | PAID_UP | SURRENDERED | CLAIMED | UNKNOWN",
  "notes": "等待期、保障责任、免责条款等关键摘录",
  "aiSummary": "保额、等待期、保障责任、免责条款、缴费安排摘要。必须包含：仅供参考，不构成保险建议。"
}

要求：
1. 无法识别的字段填 null 或空字符串。
2. 金额只填数字，不要带人民币符号、逗号或单位。
3. 日期尽量转换成 YYYY-MM-DD。
4. 不做销售建议，不承诺理赔结果。
`;
}

function parseImportedPolicy(text: string): ParsedPolicy {
  const jsonText = text.match(/```json\s*([\s\S]*?)```/)?.[1] ?? text.match(/```\s*([\s\S]*?)```/)?.[1] ?? text;
  const start = jsonText.indexOf("{");
  const end = jsonText.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("AI 没有返回可解析的保单 JSON");
  }
  return JSON.parse(jsonText.slice(start, end + 1)) as ParsedPolicy;
}

function normalizeInsuranceType(value?: InsuranceType | string | null): InsuranceType {
  const values = Object.values(InsuranceType) as string[];
  return value && values.includes(value) ? (value as InsuranceType) : InsuranceType.OTHER;
}

function normalizeInsuranceStatus(value?: InsuranceStatus | string | null): InsuranceStatus {
  const values = Object.values(InsuranceStatus) as string[];
  return value && values.includes(value) ? (value as InsuranceStatus) : InsuranceStatus.UNKNOWN;
}

function normalizeNumber(value?: number | string | null) {
  if (value === undefined || value === null || value === "") return undefined;
  const number = Number(String(value).replaceAll(",", ""));
  return Number.isFinite(number) ? number : undefined;
}

function parseDate(value?: string | null) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

async function syncPremiumReminder(
  policyId: string,
  policyName: string,
  dueDate?: Date,
  amount?: number,
  paymentMethod?: string
) {
  await prisma.insurancePremiumReminder.deleteMany({
    where: {
      policyId,
      isCompleted: false
    }
  });

  if (!dueDate) return;

  await prisma.insurancePremiumReminder.create({
    data: {
      policyId,
      dueDate,
      title: `${policyName} 续费/缴费`,
      amount,
      notes: paymentMethod
    }
  });
}

export async function analyzeInsurancePolicy(policyId: string): Promise<InsurancePolicyActionState> {
  const policy = await prisma.insurancePolicy.findUnique({
    where: { id: policyId },
    include: { files: true }
  });

  if (!policy) {
    return { error: "保单不存在" };
  }

  const prompt = `
你是家庭保险档案整理助手。请基于保单信息生成摘要，重点识别或整理：
保额、等待期、保障责任、免责条款、缴费与到期提醒。

严格要求：
1. 不做销售建议。
2. 不承诺理赔结果。
3. 不替代保险合同、保险公司或专业顾问意见。
4. 信息不足时明确说明“资料不足”。

保单名称：${policy.policyName}
保险公司：${policy.insuranceCompany ?? "未填写"}
险种：${insuranceTypeLabels[policy.insuranceType]}
投保人：${policy.policyHolder ?? "未填写"}
被保人：${policy.insuredPerson ?? "未填写"}
受益人：${policy.beneficiary ?? "未填写"}
保单号：${policy.policyNumber ?? "未填写"}
生效日期：${policy.effectiveDate?.toISOString().slice(0, 10) ?? "未填写"}
到期日期：${policy.expiryDate?.toISOString().slice(0, 10) ?? "未填写"}
缴费方式：${policy.paymentMethod ?? "未填写"}
年保费：${policy.annualPremium ?? "未填写"}
保额：${policy.coverageAmount ?? "未填写"}
状态：${insuranceStatusLabels[policy.status]}
备注：${policy.notes ?? "未填写"}
`;

  try {
    let summary: string;
    const file = policy.files[0];

    if (file) {
      const bytes = await readFile(path.join(process.cwd(), file.path));
      const fileData = `data:${file.mimeType};base64,${bytes.toString("base64")}`;
      const content =
        file.mimeType === "application/pdf"
          ? [
              { type: "input_text", text: `${prompt}\n请先从保单 PDF 中提取关键条款，再生成摘要。` },
              { type: "input_file", filename: file.originalName, file_data: fileData }
            ]
          : [
              { type: "input_text", text: `${prompt}\n请先从保单截图中识别关键条款，再生成摘要。` },
              { type: "input_image", image_url: fileData }
            ];

      summary = await generateAiResponse([{ role: "user", content }]);
    } else {
      summary = await generateAiText(prompt);
    }

    await prisma.insurancePolicy.update({
      where: { id: policyId },
      data: {
        aiSummary: summary,
        analyzedAt: new Date()
      }
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "AI 保单摘要失败" };
  }

  revalidatePath("/insurance");
  revalidatePath(`/insurance/${policyId}`);
  return {};
}
