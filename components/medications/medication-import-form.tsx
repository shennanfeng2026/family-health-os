"use client";

import { MobileImportForm } from "@/components/imports/mobile-import-form";
import type { MedicationActionState } from "@/lib/medications/actions";

export function MedicationImportForm({
  action,
  enabled
}: {
  action: (state: MedicationActionState, formData: FormData) => Promise<MedicationActionState>;
  enabled: boolean;
}) {
  return (
    <MobileImportForm<MedicationActionState>
      title="拍照 / 上传用药资料"
      description="拍下药盒、处方、用药清单或购药截图后，AI 会优先提取药品名称。剂量和频率默认按说明或医嘱，避免录入负担。"
      fileName="medicationFile"
      fileLabel="药盒、处方或用药清单"
      textName="medicationText"
      textLabel="用药资料文字 / OCR 结果"
      textPlaceholder="图片识别不稳定时，把药盒、处方或截图识别出的文字粘贴到这里。"
      buttonLabel="上传并生成用药记录"
      enabled={enabled}
      action={action}
    />
  );
}
