import { readFileSync } from "node:fs";
import path from "node:path";

export type AiRuntimeConfig = {
  aiProvider: string;
  deepseekApiKey: string;
  deepseekModel: string;
  openaiApiKey: string;
  openaiModel: string;
  openaiBaseUrl: string;
  openaiApiStyle: string;
};

const defaults: AiRuntimeConfig = {
  aiProvider: "deepseek",
  deepseekApiKey: "",
  deepseekModel: "deepseek-v4-pro",
  openaiApiKey: "",
  openaiModel: "gpt-5.4-mini",
  openaiBaseUrl: "",
  openaiApiStyle: "chat"
};

const envMap: Record<keyof AiRuntimeConfig, string> = {
  aiProvider: "AI_PROVIDER",
  deepseekApiKey: "DEEPSEEK_API_KEY",
  deepseekModel: "DEEPSEEK_MODEL",
  openaiApiKey: "OPENAI_API_KEY",
  openaiModel: "OPENAI_MODEL",
  openaiBaseUrl: "OPENAI_BASE_URL",
  openaiApiStyle: "OPENAI_API_STYLE"
};

export function getAiRuntimeConfig(): AiRuntimeConfig {
  const fileValues = readEnvFile();

  return {
    aiProvider: getValue(fileValues, "aiProvider"),
    deepseekApiKey: getValue(fileValues, "deepseekApiKey"),
    deepseekModel: getValue(fileValues, "deepseekModel"),
    openaiApiKey: getValue(fileValues, "openaiApiKey"),
    openaiModel: getValue(fileValues, "openaiModel"),
    openaiBaseUrl: getValue(fileValues, "openaiBaseUrl"),
    openaiApiStyle: getValue(fileValues, "openaiApiStyle")
  };
}

export function readEnvFile() {
  try {
    const envPath = path.join(process.cwd(), ".env");
    const content = readFileSync(envPath, "utf8");
    const values = new Map<string, string>();

    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
      if (!match) continue;
      values.set(match[1], unquote(match[2].trim()));
    }

    return values;
  } catch {
    return new Map<string, string>();
  }
}

function getValue(fileValues: Map<string, string>, key: keyof AiRuntimeConfig) {
  const envName = envMap[key];
  return fileValues.get(envName) ?? process.env[envName] ?? defaults[key];
}

function unquote(value: string) {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
    return value.slice(1, -1);
  }
  return value;
}
