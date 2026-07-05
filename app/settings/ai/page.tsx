import { AiSettingsForm } from "@/components/settings/ai-settings-form";
import { PageHeader } from "@/components/layout/page-header";
import { getAiSettings, saveAiSettings } from "@/lib/settings/ai-actions";

export default async function AiSettingsPage() {
  const settings = await getAiSettings();

  return (
    <>
      <PageHeader title="AI 设置" description="配置 DeepSeek 与中转站 GPT 路由。保存后无需手动重启，下一次 AI 请求会读取新配置。" />
      <AiSettingsForm settings={settings} action={saveAiSettings} />
    </>
  );
}
