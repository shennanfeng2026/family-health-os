"use server";

import { revalidatePath } from "next/cache";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { ReportType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { generateAiResponse, generateAiText, supportsDirectFileUnderstanding } from "@/lib/ai/openai";
import { saveUploadedFile } from "@/lib/files/storage";
import { healthReportSchema } from "@/lib/reports/validators";

export type ReportActionState = {
  error?: string;
  success?: string;
  analysis?: string;
  eventId?: string;
};

type SavedUpload = Awaited<ReturnType<typeof saveUploadedFile>>;

export async function createHealthReport(
  memberId: string,
  _: ReportActionState,
  formData: FormData
): Promise<ReportActionState> {
  const parsed = healthReportSchema.safeParse({
    reportType: String(formData.get("reportType") ?? ReportType.OTHER),
    title: String(formData.get("title") ?? ""),
    reportDate: String(formData.get("reportDate") ?? ""),
    summary: String(formData.get("summary") ?? ""),
    reportText: String(formData.get("reportText") ?? "")
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "报告信息不完整" };
  }

  const files = formData.getAll("attachment").filter((value): value is File => value instanceof File && value.size > 0);
  const treatmentEventId = String(formData.get("treatmentEventId") ?? "").trim();

  if (files.length === 0) {
    return { error: "请上传报告文件" };
  }

  try {
    const savedFiles = await Promise.all(files.map((file) => saveUploadedFile(file, "reports")));
    const treatmentEvent = treatmentEventId
      ? await prisma.treatmentEvent.findFirst({
          where: { id: treatmentEventId, memberId },
          select: { id: true }
        })
      : null;

    const report = await prisma.healthReport.create({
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

    if (treatmentEvent) {
      await prisma.treatmentEventReport.create({
        data: {
          eventId: treatmentEvent.id,
          reportId: report.id
        }
      });
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "报告保存失败" };
  }

  revalidatePath("/reports");
  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/reports`);
  return {};
}

export async function analyzeHealthReport(reportId: string): Promise<ReportActionState> {
  const report = await prisma.healthReport.findUnique({
    where: { id: reportId },
    include: {
      member: true,
      files: true
    }
  });

  if (!report) {
    return { error: "报告不存在" };
  }

  const sourceText = [report.summary, report.reportText].filter(Boolean).join("\n\n");

  try {
    const prompt = `
你是家庭健康报告解读助手。请基于用户手动录入的报告文字/指标做解释。

严格要求：
1. 不能进行医疗诊断。
2. 不能替代医生意见。
3. 只能做指标说明、异常项提示、历史趋势对比建议。
4. 如果信息不足，要明确说“资料不足”。
5. 必须包含免责声明：本分析仅供参考，不能替代专业医生意见。

成员：${report.member.name}
报告标题：${report.title}
报告日期：${report.reportDate.toISOString().slice(0, 10)}
报告类型：${report.reportType}
附件：${report.files.map((file) => file.originalName).join("，") || "无"}

报告文字/指标：
${sourceText}
`;

    let analysis: string;

    if (sourceText.trim()) {
      analysis = await generateAiText(prompt);
    } else {
      if (report.files.length === 0) {
        return { error: "请先填写报告文字/指标，或上传 PDF/JPG/PNG 报告文件" };
      }

      if (!supportsDirectFileUnderstanding()) {
        return { error: "当前 AI_PROVIDER 不支持直接读 PDF/图片。请在报告里填写 OCR 文字或关键指标后再解读。" };
      }

      const fileInputs = await Promise.all(report.files.map(buildAiFileInput));
      const content = [
        { type: "input_text", text: `${prompt}\n请先从所有附件中提取关键指标，再输出指标说明、异常项提示、历史趋势对比建议。` },
        ...fileInputs
      ];

      analysis = await generateAiResponse([
        {
          role: "user",
          content
        }
      ]);
    }

    await prisma.healthReport.update({
      where: { id: report.id },
      data: {
        aiAnalysis: analysis,
        analyzedAt: new Date()
      }
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "AI 报告解读失败" };
  }

  revalidatePath("/reports");
  revalidatePath(`/members/${report.memberId}/reports`);
  return {};
}

export async function analyzeReportSet(
  memberId: string,
  _: ReportActionState,
  formData: FormData
): Promise<ReportActionState> {
  const reportIds = formData.getAll("reportIds").map(String).filter(Boolean);
  const context = String(formData.get("context") ?? "").trim();
  const eventTitle = String(formData.get("eventTitle") ?? "").trim();
  const eventDateInput = String(formData.get("eventDate") ?? "").trim();

  if (reportIds.length < 2) {
    return { error: "请至少选择 2 份报告进行组合解读" };
  }

  const reports = await prisma.healthReport.findMany({
    where: {
      memberId,
      id: { in: reportIds }
    },
    orderBy: { reportDate: "asc" },
    include: {
      member: true,
      files: true
    }
  });

  if (reports.length < 2) {
    return { error: "没有找到足够的报告进行组合解读" };
  }

  const sourceText = reports
    .map((report, index) =>
      [
        `报告 ${index + 1}`,
        `标题：${report.title}`,
        `日期：${report.reportDate.toISOString().slice(0, 10)}`,
        `类型：${report.reportType}`,
        `摘要：${report.summary || "未填写"}`,
        `文字/指标：${report.reportText || "未填写"}`,
        `附件：${report.files.map((file) => file.originalName).join("，") || "无"}`
      ].join("\n")
    )
    .join("\n\n");

  const prompt = `
你是家庭健康资料整理助手。请把同一次就诊、治疗或复查相关的多份检查报告放在一起做组合解读。

严格要求：
1. 不能进行医疗诊断，不能替代医生意见。
2. 只能做报告信息整理、指标说明、异常项提示、不同报告之间的关联观察、复诊沟通清单。
3. 不要给出用药决策，不要判断治疗方案是否正确。
4. 如果资料不足，要明确说明“资料不足”。
5. 必须包含免责声明：本分析仅供参考，不能替代专业医生意见。

请按以下结构输出：
一、组合摘要
二、关键异常或需关注项目
三、报告之间的关联观察
四、和历史/本次资料相比的变化
五、下次就医可询问医生的问题
六、免责声明

成员：${reports[0]?.member.name}
补充背景：${context || "未填写"}

报告资料：
${sourceText}
`;

  try {
    const hasEnoughText = reports.some((report) => [report.summary, report.reportText].filter(Boolean).join("").trim().length > 0);
    const files = reports.flatMap((report) => report.files);
    let analysis: string;

    if (hasEnoughText) {
      analysis = await generateAiText(prompt);
    } else {
      if (files.length === 0) {
        return { error: "这些报告没有文字/指标，也没有附件可供解读" };
      }

      if (!supportsDirectFileUnderstanding()) {
        return { error: "当前模型不能直接读图片/PDF。请先在报告里补充 OCR 文字或关键指标，再做组合解读。" };
      }

      const fileInputs = await Promise.all(files.map(buildAiFileInput));
      analysis = await generateAiResponse([
        {
          role: "user",
          content: [
            { type: "input_text", text: `${prompt}\n请结合所有附件内容进行组合解读。` },
            ...fileInputs
          ]
        }
      ]);
    }

    const eventDate = parseDate(eventDateInput) ?? reports[0]?.reportDate ?? new Date();
    const title = eventTitle || buildTreatmentEventTitle(reports);
    const event = await prisma.treatmentEvent.create({
      data: {
        memberId,
        title,
        eventDate,
        context: context || undefined,
        aiSummary: analysis,
        analyzedAt: new Date(),
        reports: {
          create: reports.map((report) => ({
            reportId: report.id
          }))
        }
      }
    });

    revalidatePath(`/members/${memberId}`);
    revalidatePath(`/members/${memberId}/reports`);
    return { success: `已保存为治疗事件：${title}`, analysis, eventId: event.id };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "组合解读失败" };
  }
}

export async function attachItemsToTreatmentEvent(
  eventId: string,
  memberId: string,
  _: ReportActionState,
  formData: FormData
): Promise<ReportActionState> {
  const reportIds = formData.getAll("reportIds").map(String).filter(Boolean);
  const visitIds = formData.getAll("visitIds").map(String).filter(Boolean);
  const examIds = formData.getAll("examIds").map(String).filter(Boolean);
  const medicationIds = formData.getAll("medicationIds").map(String).filter(Boolean);

  if (reportIds.length + visitIds.length + examIds.length + medicationIds.length === 0) {
    return { error: "请至少选择一条资料" };
  }

  const event = await prisma.treatmentEvent.findFirst({
    where: { id: eventId, memberId }
  });

  if (!event) {
    return { error: "治疗事件不存在" };
  }

  try {
    const [reports, visits, exams, medications] = await Promise.all([
      prisma.healthReport.findMany({ where: { id: { in: reportIds }, memberId }, select: { id: true } }),
      prisma.medicalVisit.findMany({ where: { id: { in: visitIds }, memberId }, select: { id: true } }),
      prisma.physicalExam.findMany({ where: { id: { in: examIds }, memberId }, select: { id: true } }),
      prisma.medicationRecord.findMany({ where: { id: { in: medicationIds }, memberId }, select: { id: true } })
    ]);

    await prisma.$transaction([
      ...reports.map((report) =>
        prisma.treatmentEventReport.upsert({
          where: { eventId_reportId: { eventId, reportId: report.id } },
          update: {},
          create: { eventId, reportId: report.id }
        })
      ),
      ...visits.map((visit) =>
        prisma.treatmentEventVisit.upsert({
          where: { eventId_visitId: { eventId, visitId: visit.id } },
          update: {},
          create: { eventId, visitId: visit.id }
        })
      ),
      ...exams.map((exam) =>
        prisma.treatmentEventExam.upsert({
          where: { eventId_examId: { eventId, examId: exam.id } },
          update: {},
          create: { eventId, examId: exam.id }
        })
      ),
      ...medications.map((medication) =>
        prisma.treatmentEventMedication.upsert({
          where: { eventId_medicationId: { eventId, medicationId: medication.id } },
          update: {},
          create: { eventId, medicationId: medication.id }
        })
      )
    ]);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "追加资料失败" };
  }

  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/reports`);
  revalidatePath(`/members/${memberId}/treatment-events/${eventId}`);
  return { success: "已追加到治疗事件" };
}

export async function updateTreatmentEvent(
  eventId: string,
  memberId: string,
  _: ReportActionState,
  formData: FormData
): Promise<ReportActionState> {
  const title = String(formData.get("title") ?? "").trim();
  const eventDate = parseDate(String(formData.get("eventDate") ?? "").trim());
  const context = String(formData.get("context") ?? "").trim();

  if (!title) {
    return { error: "请填写事件名称" };
  }

  if (!eventDate) {
    return { error: "请选择事件日期" };
  }

  try {
    await prisma.treatmentEvent.update({
      where: { id: eventId, memberId },
      data: {
        title,
        eventDate,
        context: context || undefined
      }
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "治疗事件更新失败" };
  }

  revalidatePath(`/members/${memberId}`);
  revalidatePath(`/members/${memberId}/reports`);
  revalidatePath(`/members/${memberId}/treatment-events/${eventId}`);
  return { success: "治疗事件已更新" };
}

async function buildAiFileInput(file: SavedUpload) {
  const bytes = await readFile(path.join(process.cwd(), file.path));
  const fileData = `data:${file.mimeType};base64,${bytes.toString("base64")}`;
  return file.mimeType === "application/pdf"
    ? { type: "input_file", filename: file.originalName, file_data: fileData }
    : { type: "input_image", image_url: fileData };
}

function parseDate(value: string) {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function buildTreatmentEventTitle(reports: Array<{ title: string; reportDate: Date }>) {
  const firstDate = reports[0]?.reportDate.toISOString().slice(0, 10);
  const firstTitle = reports[0]?.title || "组合报告";
  return [firstDate, firstTitle, "相关治疗事件"].filter(Boolean).join(" ");
}
