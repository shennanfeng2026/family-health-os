"use client";

import { MobileImportForm } from "@/components/imports/mobile-import-form";
import type { InsurancePolicyActionState } from "@/lib/insurance/actions";

export function InsuranceImportForm({
  action,
  enabled
}: {
  action: (state: InsurancePolicyActionState, formData: FormData) => Promise<InsurancePolicyActionState>;
  enabled: boolean;
}) {
  return (
    <MobileImportForm<InsurancePolicyActionState>
      title="拍照 / 上传保单解析"
      description="上传 PDF、电子保单截图或缴费记录后，AI 会尝试识别保单名称、保险公司、险种、投保人、被保人、保额、保费、保障责任和免责条款。"
      fileName="policyFile"
      fileLabel="保单文件"
      textName="policyText"
      textLabel="保单文字 / OCR 结果"
      textPlaceholder="图片识别不稳定时，把 PDF 复制出的文字或截图 OCR 文字粘贴到这里。"
      buttonLabel="上传并解析保单"
      pendingLabel="解析中"
      enabled={enabled}
      action={action}
      tone="upload"
    />
  );
}
