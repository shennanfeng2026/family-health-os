"use server";

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { generateAiText } from "@/lib/ai/openai";
import { getAiRuntimeConfig } from "@/lib/settings/ai-config";

export type AiSettingsState = {
  error?: string;
  success?: string;
};

const managedKeys = [
  "AI_PROVIDER",
  "DEEPSEEK_API_KEY",
  "DEEPSEEK_MODEL",
  "OPENAI_API_KEY",
  "OPENAI_MODEL",
  "OPENAI_BASE_URL",
  "OPENAI_API_STYLE"
];

export async function saveAiSettings(_: AiSettingsState, formData: FormData): Promise<AiSettingsState> {
  const current = getAiRuntimeConfig();
  const deepseekApiKey = String(formData.get("deepseekApiKey") ?? "").trim();
  const openaiApiKey = String(formData.get("openaiApiKey") ?? "").trim();
  const nextValues = {
    AI_PROVIDER: normalizeProvider(String(formData.get("aiProvider") ?? "deepseek")),
    DEEPSEEK_API_KEY: deepseekApiKey || current.deepseekApiKey,
    DEEPSEEK_MODEL: String(formData.get("deepseekModel") ?? "deepseek-v4-pro").trim() || "deepseek-v4-pro",
    OPENAI_API_KEY: openaiApiKey || current.openaiApiKey,
    OPENAI_MODEL: String(formData.get("openaiModel") ?? "gpt-5.4-mini").trim() || "gpt-5.4-mini",
    OPENAI_BASE_URL: String(formData.get("openaiBaseUrl") ?? "").trim(),
    OPENAI_API_STYLE: normalizeApiStyle(String(formData.get("openaiApiStyle") ?? "chat"))
  };

  try {
    await writeEnvValues(nextValues);

    if (formData.get("intent") === "test") {
      const text = await generateAiText('请返回 JSON：{"ok":true,"message":"AI 连接正常"}', { json: true });
      return { success: `配置已保存，AI 测试成功：${text.slice(0, 80)}` };
    }

    return { success: "AI 配置已保存，下一次 AI 请求会直接使用新配置。" };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "AI 配置保存失败" };
  }
}

export async function getAiSettings() {
  const config = getAiRuntimeConfig();

  return {
    aiProvider: config.aiProvider,
    deepseekModel: config.deepseekModel,
    openaiModel: config.openaiModel,
    openaiBaseUrl: config.openaiBaseUrl,
    openaiApiStyle: config.openaiApiStyle,
    deepseekConfigured: Boolean(config.deepseekApiKey),
    deepseekKeyLabel: maskSecret(config.deepseekApiKey),
    openaiConfigured: Boolean(config.openaiApiKey),
    openaiKeyLabel: maskSecret(config.openaiApiKey),
    routeLabel: buildRouteLabel(config)
  };
}

async function writeEnvValues(nextValues: Record<string, string>) {
  const envPath = path.join(process.cwd(), ".env");
  const current = await readEnv(envPath);
  const preservedLines = current
    .split(/\r?\n/)
    .filter((line) => {
      const match = line.match(/^([A-Z0-9_]+)=/);
      return !match || (!managedKeys.includes(match[1]) && match[1] !== "DATABASE_URL");
    })
    .filter((line) => line.trim() !== "");

  const databaseUrl = readEnvValue(current, "DATABASE_URL") || "file:../data/dev.db";
  const extraLines = preservedLines.length ? ["", ...preservedLines] : [];
  const lines = [
    `DATABASE_URL=${quote(databaseUrl)}`,
    "",
    `AI_PROVIDER=${quote(nextValues.AI_PROVIDER)}`,
    `DEEPSEEK_API_KEY=${quote(nextValues.DEEPSEEK_API_KEY)}`,
    `DEEPSEEK_MODEL=${quote(nextValues.DEEPSEEK_MODEL)}`,
    "",
    `OPENAI_API_KEY=${quote(nextValues.OPENAI_API_KEY)}`,
    `OPENAI_MODEL=${quote(nextValues.OPENAI_MODEL)}`,
    `OPENAI_BASE_URL=${quote(nextValues.OPENAI_BASE_URL)}`,
    `OPENAI_API_STYLE=${quote(nextValues.OPENAI_API_STYLE)}`,
    ...extraLines
  ];

  await writeFile(envPath, `${lines.join("\n")}\n`, "utf8");
}

async function readEnv(envPath: string) {
  try {
    return await readFile(envPath, "utf8");
  } catch {
    return "";
  }
}

function readEnvValue(content: string, key: string) {
  const match = content.match(new RegExp(`^${key}=(.*)$`, "m"));
  if (!match) return "";
  return unquote(match[1].trim());
}

function quote(value: string) {
  return `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"`;
}

function unquote(value: string) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}

function normalizeProvider(value: string) {
  return value === "openai" ? "openai" : "deepseek";
}

function normalizeApiStyle(value: string) {
  return value === "responses" ? "responses" : "chat";
}

function buildRouteLabel(config: ReturnType<typeof getAiRuntimeConfig>) {
  if (config.aiProvider === "openai") return "仅使用中转站 / OpenAI 兼容模型";
  if (config.deepseekApiKey && config.openaiApiKey) return "DeepSeek 优先，中转站 GPT 兜底";
  if (config.deepseekApiKey) return "仅 DeepSeek 可用";
  if (config.openaiApiKey) return "DeepSeek 未配置，将使用中转站 GPT";
  return "未配置 AI Key";
}

function maskSecret(value: string) {
  if (!value) return "";
  if (value.length <= 8) return "已保存";
  return `已保存，尾号 ${value.slice(-4)}`;
}
