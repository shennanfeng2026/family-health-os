"use client";

import { MobileImportForm } from "@/components/imports/mobile-import-form";
import type { VisitActionState } from "@/lib/visits/actions";

export function VisitImportForm({
  action,
  enabled
}: {
  action: (state: VisitActionState, formData: FormData) => Promise<VisitActionState>;
  enabled: boolean;
}) {
  return (
    <MobileImportForm<VisitActionState>
      title="拍照 / 上传就诊资料"
      description="拍下病历、处方、出院小结或就诊截图后，AI 会整理医院、科室、主诉、结果和用药方案。"
      fileName="visitFile"
      fileLabel="就诊资料"
      textName="visitText"
      textLabel="就诊资料文字 / OCR 结果"
      textPlaceholder="把病历、处方或截图识别出的文字粘贴到这里，能提高识别稳定性。"
      buttonLabel="上传并生成就诊记录"
      enabled={enabled}
      action={action}
    />
  );
}
