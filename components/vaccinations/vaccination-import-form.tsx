"use client";

import { MobileImportForm } from "@/components/imports/mobile-import-form";
import type { VaccinationActionState } from "@/lib/vaccinations/actions";

export function VaccinationImportForm({
  action,
  enabled
}: {
  action: (state: VaccinationActionState, formData: FormData) => Promise<VaccinationActionState>;
  enabled: boolean;
}) {
  return (
    <MobileImportForm<VaccinationActionState>
      title="拍照 / 上传接种本"
      description="拍下接种本、疫苗截图或上传 PDF 后，AI 会整理疫苗名称、接种日期和下次接种日期，并自动生成提醒。"
      fileName="vaccinationFile"
      fileLabel="接种本或疫苗截图"
      textName="vaccinationText"
      textLabel="接种本文字 / OCR 结果"
      textPlaceholder="图片识别不稳定时，把手机相册、微信或系统预览识别出的文字粘贴到这里。"
      buttonLabel="上传并生成疫苗记录"
      enabled={enabled}
      action={action}
    />
  );
}
