import { prisma } from "@/lib/db/prisma";
import { generateAiText } from "@/lib/ai/openai";
import {
  healthProfileCertaintyLabels,
  healthProfileFrequencyLabels,
  healthProfileSeverityLabels,
  healthProfileSourceLabels,
  healthProfileTimePrecisionLabels,
  healthProfileTypeLabels
} from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

const disclaimer = "本分析仅供参考，不能替代专业医生意见。";

export async function buildHealthSummaryPrompt(memberId: string) {
  const member = await prisma.familyMember.findUnique({
    where: { id: memberId },
    include: {
      healthProfileEntries: { orderBy: { occurredAt: "desc" } },
      physicalExams: { orderBy: { examDate: "desc" }, take: 10 },
      medicalVisits: { orderBy: { visitDate: "desc" }, take: 10 },
      healthReports: {
        orderBy: { reportDate: "desc" },
        take: 20,
        include: { files: true }
      },
      treatmentEvents: {
        orderBy: { eventDate: "desc" },
        take: 10,
        include: {
          reports: true,
          visits: true,
          exams: true,
          medications: true
        }
      },
      medications: { orderBy: { startDate: "desc" }, take: 10 },
      vaccinations: { orderBy: { vaccinationDate: "desc" }, take: 10 }
    }
  });

  if (!member) {
    throw new Error("家庭成员不存在");
  }

  return `
你是家庭健康时间线整理助手。请基于以下家庭成员的长期健康时间线，生成阶段性健康总览、风险提示和就医沟通清单。

严格要求：
1. 不能进行医疗诊断。
2. 不能替代医生意见。
3. 对异常趋势只能表达为“建议关注/建议咨询医生/建议复查时确认”，不得下诊断。
4. 不要给出自行用药、停药、改变治疗方案的指令。
5. 信息不足时要明确写“资料不足”，并说明建议补充什么资料。
6. 必须按以下标题输出：
   一、近期健康摘要
   二、已知病史/治疗事件整理
   三、体检和检查报告中的变化
   四、当前需要重点关注的问题
   五、建议补充的资料
   六、下次就医可询问医生的问题
   七、免责声明
7. 必须包含免责声明：${disclaimer}

成员：
姓名：${member.name}
出生日期：${formatDate(member.birthDate)}
身高：${member.heightCm ?? "未填写"} cm
体重：${member.weightKg ?? "未填写"} kg

健康档案/长期背景：
${member.healthProfileEntries
  .map(
    (item) =>
      `- ${healthProfileTypeLabels[item.type]}｜${item.title}：${item.description}；确认程度：${healthProfileCertaintyLabels[item.certainty]}；来源：${
        healthProfileSourceLabels[item.source]
      }；时间精度：${healthProfileTimePrecisionLabels[item.timePrecision]}；大概时间：${item.approximateTime || "无"}；频率：${
        healthProfileFrequencyLabels[item.frequency]
      }；严重程度：${healthProfileSeverityLabels[item.severity]}；相关家人：${item.relatedPeople || "无"}`
  )
  .join("\n") || "暂无"}

体检记录：
${member.physicalExams
  .map(
    (exam) =>
      `- ${formatDate(exam.examDate)} BMI ${exam.bmi ?? "无"}，体重 ${exam.weightKg ?? "无"}，血压 ${
        exam.systolicBp && exam.diastolicBp ? `${exam.systolicBp}/${exam.diastolicBp}` : "无"
      }，空腹血糖 ${exam.fastingGlucose ?? "无"}`
  )
  .join("\n") || "暂无"}

近期就诊：
${member.medicalVisits
  .map(
    (visit) =>
      `- ${formatDate(visit.visitDate)} ${[visit.hospital, visit.department].filter(Boolean).join(" ")}；主诉：${visit.chiefComplaint ?? "无"}；结果：${
        visit.diagnosis ?? "无"
      }；方案：${visit.treatmentPlan ?? "无"}`
  )
  .join("\n") || "暂无"}

检查报告：
${member.healthReports
  .map(
    (report) =>
      `- ${formatDate(report.reportDate)} ${report.title}；摘要：${report.summary ?? "无"}；文字/指标：${report.reportText ?? "无"}；附件：${
        report.files.length
      } 个`
  )
  .join("\n") || "暂无"}

治疗事件：
${member.treatmentEvents
  .map(
    (event) =>
      `- ${formatDate(event.eventDate)} ${event.title}；背景：${event.context ?? "无"}；关联：${event.reports.length} 份报告、${event.visits.length} 条就诊、${
        event.exams.length
      } 条体检、${event.medications.length} 条用药；AI摘要：${event.aiSummary ?? "无"}`
  )
  .join("\n") || "暂无"}

当前/历史用药：
${member.medications.map((med) => `- ${formatDate(med.startDate)} ${med.medicineName} ${med.dosage ?? ""} ${med.frequency ?? ""} ${med.notes ?? ""}`).join("\n") || "暂无"}

疫苗记录：
${member.vaccinations.map((vac) => `- ${vac.vaccineName} ${formatDate(vac.vaccinationDate)}；下次：${formatDate(vac.nextDueDate)}；备注：${vac.notes ?? "无"}`).join("\n") || "暂无"}
`;
}

export async function generateHealthSummary(memberId: string) {
  const prompt = await buildHealthSummaryPrompt(memberId);
  const text = await generateAiText(prompt);

  const summary = await prisma.aiHealthSummary.create({
    data: {
      memberId,
      title: "AI 健康时间线总览",
      summary: text,
      disclaimer
    }
  });

  return summary;
}
