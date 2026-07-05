import type {
  BloodType,
  FileType,
  Gender,
  HealthProfileCertainty,
  HealthProfileFrequency,
  HealthProfileSeverity,
  HealthProfileSource,
  HealthProfileTimePrecision,
  HealthProfileType,
  InsuranceStatus,
  InsuranceType,
  Relationship,
  ReminderType,
  ReportType
} from "@prisma/client";

export const genderLabels: Record<Gender, string> = {
  MALE: "男",
  FEMALE: "女",
  OTHER: "其他",
  UNKNOWN: "未填写"
};

export const bloodTypeLabels: Record<BloodType, string> = {
  A: "A 型",
  B: "B 型",
  AB: "AB 型",
  O: "O 型",
  UNKNOWN: "未填写"
};

export const relationshipLabels: Record<Relationship, string> = {
  SELF: "本人",
  SPOUSE: "配偶",
  CHILD: "子女",
  FATHER: "父亲",
  MOTHER: "母亲",
  OTHER: "其他"
};

export const healthProfileTypeLabels: Record<HealthProfileType, string> = {
  PAST_ILLNESS: "既往病史",
  ALLERGY: "过敏史",
  SURGERY: "手术史",
  FAMILY_HISTORY: "家族病史",
  LONG_TERM_MEDICATION: "长期用药",
  OTHER: "其他"
};

export const healthProfileCertaintyLabels: Record<HealthProfileCertainty, string> = {
  CONFIRMED: "已确认",
  SUSPECTED: "疑似",
  SELF_OBSERVED: "本人观察",
  FAMILY_REPORTED: "家人转述",
  UNCERTAIN: "不确定"
};

export const healthProfileSourceLabels: Record<HealthProfileSource, string> = {
  HOSPITAL: "医院检查",
  CHECKUP: "体检发现",
  SELF_OBSERVATION: "本人观察",
  FAMILY_DESCRIPTION: "家人描述",
  MEDICATION_REACTION: "用药反应",
  OTHER: "其他来源",
  UNKNOWN: "未填写"
};

export const healthProfileTimePrecisionLabels: Record<HealthProfileTimePrecision, string> = {
  EXACT_DATE: "精确日期",
  YEAR_MONTH: "年月",
  YEAR_ONLY: "年份",
  APPROXIMATE: "大概时间",
  UNKNOWN: "不确定"
};

export const healthProfileSeverityLabels: Record<HealthProfileSeverity, string> = {
  MILD: "轻微",
  MODERATE: "中等",
  SEVERE: "严重",
  UNKNOWN: "不确定"
};

export const healthProfileFrequencyLabels: Record<HealthProfileFrequency, string> = {
  ONCE: "单次",
  OCCASIONAL: "偶发",
  SEASONAL: "季节性",
  RECURRENT: "反复复发",
  CHRONIC: "长期存在",
  RESOLVED: "已缓解",
  UNKNOWN: "不确定"
};

export const reportTypeLabels: Record<ReportType, string> = {
  LAB_TEST: "化验单",
  CT: "CT",
  MRI: "MRI",
  ULTRASOUND: "B超",
  PATHOLOGY: "病理报告",
  PHYSICAL_EXAM: "体检报告",
  OTHER: "其他"
};

export const fileTypeLabels: Record<FileType, string> = {
  PDF: "PDF",
  JPG: "JPG",
  PNG: "PNG",
  OTHER: "其他"
};

export const reminderTypeLabels: Record<ReminderType, string> = {
  VACCINATION: "疫苗提醒",
  MEDICATION: "用药提醒",
  FOLLOW_UP: "复诊提醒",
  PHYSICAL_EXAM: "体检提醒",
  OTHER: "其他提醒"
};

export const insuranceTypeLabels: Record<InsuranceType, string> = {
  MILLION_MEDICAL: "百万医疗",
  CRITICAL_ILLNESS: "重疾险",
  ACCIDENT: "意外险",
  TERM_LIFE: "定期寿险",
  ANNUITY: "年金险",
  EDUCATION: "教育金",
  PENSION: "养老险",
  AUTO: "车险",
  HOME_PROPERTY: "家财险",
  OTHER: "其他"
};

export const insuranceStatusLabels: Record<InsuranceStatus, string> = {
  ACTIVE: "保障中",
  EXPIRED: "已到期",
  PAID_UP: "已缴清",
  SURRENDERED: "已退保",
  CLAIMED: "已理赔",
  UNKNOWN: "未确认"
};
