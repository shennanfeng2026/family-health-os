"use client";

import { MobileImportForm } from "@/components/imports/mobile-import-form";
import type { ExamActionState } from "@/lib/exams/actions";

export function ExamImportForm({
  action,
  enabled
}: {
  action: (state: ExamActionState, formData: FormData) => Promise<ExamActionState>;
  enabled: boolean;
}) {
  return (
    <MobileImportForm<ExamActionState>
      title="拍照 / 上传体检报告"
      description="手机拍照或上传体检报告、化验单截图后，AI 会提取血压、血糖、血脂、尿酸、肝肾功能等指标，并生成结构化体检记录。"
      fileName="examFile"
      fileLabel="体检报告"
      textName="examText"
      textLabel="报告文字 / OCR 结果"
      textPlaceholder="图片识别不稳定时，把手机相册、微信或系统预览识别出的文字粘贴到这里。"
      buttonLabel="上传并生成体检记录"
      enabled={enabled}
      action={action}
      multiple
    />
  );
}
