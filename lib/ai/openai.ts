import { fetch as undiciFetch, ProxyAgent } from "undici";
import { getAiRuntimeConfig } from "@/lib/settings/ai-config";

type OpenAiResponsePayload = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      text?: string;
      type?: string;
    }>;
  }>;
};

type DeepSeekResponsePayload = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

type ChatCompletionPayload = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export function getAiProvider() {
  const config = getAiRuntimeConfig();
  return (config.aiProvider || (config.deepseekApiKey ? "deepseek" : "openai")).toLowerCase();
}

export function isAiConfigured() {
  const provider = getAiProvider();
  const config = getAiRuntimeConfig();
  if (provider === "deepseek" || provider === "auto") return Boolean(config.deepseekApiKey || config.openaiApiKey);
  return Boolean(config.openaiApiKey);
}

export function supportsDirectFileUnderstanding() {
  const config = getAiRuntimeConfig();
  return Boolean(config.openaiApiKey);
}

export async function generateAiText(prompt: string, options?: { json?: boolean }) {
  const provider = getAiProvider();

  if (provider === "openai") {
    return generateTextWithOpenAIProvider(prompt, options);
  }

  return generateTextWithRoutedFallback(prompt, options);
}

export async function generateAiResponse(input: unknown) {
  if (typeof input === "string") {
    return generateAiText(input);
  }

  const config = getAiRuntimeConfig();
  if (!config.openaiApiKey) {
    throw new Error("当前模型路由仅能直接处理文字。请先粘贴 PDF 文本或 OCR 识别后的文字，再进行解析。");
  }

  return generateResponseWithOpenAIProvider(input);
}

async function generateResponseWithOpenAIProvider(input: unknown) {
  if (getOpenAiApiStyle() === "chat") {
    return generateChatCompletionWithOpenAIInput(input);
  }

  return generateResponseWithOpenAI(input);
}

export async function generateResponseWithOpenAI(input: unknown) {
  const config = getAiRuntimeConfig();
  const apiKey = config.openaiApiKey;

  if (!apiKey) {
    throw new Error("未配置 OPENAI_API_KEY，无法使用 OpenAI 文件识别能力");
  }

  const response = await fetchWithOpenAiBaseFallback("/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: config.openaiModel || "gpt-5.4-mini",
      input,
      temperature: 0.2
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI 请求失败：${response.status}`);
  }

  const data = (await response.json()) as OpenAiResponsePayload;
  const text = data.output_text ?? data.output?.flatMap((item) => item.content ?? []).map((item) => item.text).filter(Boolean).join("\n");

  if (!text) {
    throw new Error("OpenAI 没有返回可用文本");
  }

  return text;
}

async function generateTextWithOpenAIProvider(prompt: string, options?: { json?: boolean }) {
  if (getOpenAiApiStyle() === "chat") {
    return generateChatCompletionWithOpenAI(prompt, options);
  }

  return generateResponseWithOpenAI(prompt);
}

async function generateTextWithRoutedFallback(prompt: string, options?: { json?: boolean }) {
  const errors: string[] = [];
  const config = getAiRuntimeConfig();

  if (config.deepseekApiKey) {
    try {
      const text = await generateTextWithDeepSeek(prompt, options);
      assertUsableAiText(text, options);
      return text;
    } catch (error) {
      errors.push(`DeepSeek：${error instanceof Error ? error.message : "请求失败"}`);
    }
  } else {
    errors.push("DeepSeek：未配置 DEEPSEEK_API_KEY");
  }

  if (config.openaiApiKey) {
    try {
      const text = await generateTextWithOpenAIProvider(prompt, options);
      assertUsableAiText(text, options);
      return text;
    } catch (error) {
      errors.push(`OpenAI 兼容接口：${error instanceof Error ? error.message : "请求失败"}`);
    }
  } else {
    errors.push("OpenAI 兼容接口：未配置 OPENAI_API_KEY");
  }

  throw new Error(`AI 路由失败。${errors.join("；")}`);
}

async function generateChatCompletionWithOpenAI(prompt: string, options?: { json?: boolean }) {
  const config = getAiRuntimeConfig();
  const apiKey = config.openaiApiKey;

  if (!apiKey) {
    throw new Error("未配置 OPENAI_API_KEY，无法使用 OpenAI 兼容模型");
  }

  const response = await fetchWithOpenAiBaseFallback("/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: config.openaiModel || "gpt-5.4-mini",
      messages: [
        {
          role: "system",
          content: options?.json
            ? "你是严谨的信息抽取助手。必须输出合法 JSON，不要输出 Markdown。"
            : "你是严谨的家庭生活档案分析助手。"
        },
        { role: "user", content: prompt }
      ],
      response_format: options?.json ? { type: "json_object" } : undefined,
      temperature: 0.2,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI 兼容接口请求失败：${response.status}`);
  }

  const data = (await response.json()) as ChatCompletionPayload;
  const text = data.choices?.[0]?.message?.content;

  if (!text) {
    throw new Error("OpenAI 兼容接口没有返回可用文本");
  }

  return text;
}

async function generateChatCompletionWithOpenAIInput(input: unknown) {
  const config = getAiRuntimeConfig();
  const apiKey = config.openaiApiKey;

  if (!apiKey) {
    throw new Error("未配置 OPENAI_API_KEY，无法使用 OpenAI 兼容模型");
  }

  const messages = convertResponsesInputToChatMessages(input);
  const response = await fetchWithOpenAiBaseFallback("/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: config.openaiModel || "gpt-5.4-mini",
      messages,
      temperature: 0.2,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error(`OpenAI 兼容接口请求失败：${response.status}`);
  }

  const data = (await response.json()) as ChatCompletionPayload;
  const text = data.choices?.[0]?.message?.content;

  if (!text) {
    throw new Error("OpenAI 兼容接口没有返回可用文本");
  }

  return text;
}

async function generateTextWithDeepSeek(prompt: string, options?: { json?: boolean }) {
  const config = getAiRuntimeConfig();
  const apiKey = config.deepseekApiKey;

  if (!apiKey) {
    throw new Error("未配置 DEEPSEEK_API_KEY，无法使用 DeepSeek 分析");
  }

  const response = await aiFetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: config.deepseekModel || "deepseek-v4-pro",
      messages: [
        {
          role: "system",
          content: options?.json
            ? "你是严谨的信息抽取助手。必须输出合法 JSON，不要输出 Markdown。"
            : "你是严谨的家庭生活档案分析助手。"
        },
        { role: "user", content: prompt }
      ],
      response_format: options?.json ? { type: "json_object" } : undefined,
      stream: false
    })
  });

  if (!response.ok) {
    throw new Error(`DeepSeek 请求失败：${response.status}`);
  }

  const data = (await response.json()) as DeepSeekResponsePayload;
  const text = data.choices?.[0]?.message?.content;

  if (!text) {
    throw new Error("DeepSeek 没有返回可用文本");
  }

  return text;
}

export async function generateTextWithOpenAI(prompt: string) {
  return generateAiText(prompt);
}

function assertUsableAiText(text: string, options?: { json?: boolean }) {
  if (!text.trim()) {
    throw new Error("模型没有返回可用文本");
  }

  if (!options?.json) return;

  const jsonText = text.match(/```json\s*([\s\S]*?)```/)?.[1] ?? text.match(/```\s*([\s\S]*?)```/)?.[1] ?? text;
  const start = jsonText.indexOf("{");
  const end = jsonText.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("模型没有返回可解析 JSON");
  }

  JSON.parse(jsonText.slice(start, end + 1));
}

function getOpenAiBaseUrl() {
  const config = getAiRuntimeConfig();
  return (config.openaiBaseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
}

function getOpenAiApiStyle() {
  const config = getAiRuntimeConfig();
  const explicitStyle = config.openaiApiStyle?.toLowerCase();
  if (explicitStyle === "chat" || explicitStyle === "responses") return explicitStyle;
  return config.openaiBaseUrl ? "chat" : "responses";
}

async function fetchWithOpenAiBaseFallback(pathname: string, init: RequestInit) {
  const baseUrl = getOpenAiBaseUrl();
  const firstUrl = `${baseUrl}${pathname}`;
  const fallbackUrl = /\/v1$/i.test(baseUrl) ? "" : `${baseUrl}/v1${pathname}`;
  const errors: string[] = [];

  const firstResponse = await tryAiFetch(firstUrl, init, errors);
  if (firstResponse && (firstResponse.ok || firstResponse.status !== 404 || !fallbackUrl)) {
    return firstResponse;
  }

  if (!fallbackUrl) {
    if (firstResponse) return firstResponse;
    throw new Error(`OpenAI 兼容接口网络请求失败：${errors.join("；")}`);
  }

  const fallbackResponse = await tryAiFetch(fallbackUrl, init, errors);
  if (fallbackResponse) {
    return fallbackResponse;
  }

  throw new Error(`OpenAI 兼容接口网络请求失败：${errors.join("；")}`);
}

function convertResponsesInputToChatMessages(input: unknown) {
  if (!Array.isArray(input)) {
    return [{ role: "user", content: String(input) }];
  }

  return input.map((message) => {
    const record = message as { role?: string; content?: unknown };
    return {
      role: record.role === "system" || record.role === "assistant" ? record.role : "user",
      content: convertResponsesContentToChatContent(record.content)
    };
  });
}

function convertResponsesContentToChatContent(content: unknown) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return String(content ?? "");

  return content.map((item) => {
    const record = item as Record<string, unknown>;
    if (record.type === "input_text") {
      return { type: "text", text: String(record.text ?? "") };
    }

    if (record.type === "input_image") {
      return {
        type: "image_url",
        image_url: {
          url: String(record.image_url ?? "")
        }
      };
    }

    if (record.type === "input_file") {
      throw new Error("当前中转站 Chat Completions 模式暂不支持直接读取 PDF，请上传图片或粘贴 PDF/OCR 文字。");
    }

    return { type: "text", text: JSON.stringify(record) };
  });
}

async function tryAiFetch(url: string, init: RequestInit, errors: string[]) {
  try {
    return await aiFetch(url, init);
  } catch (error) {
    errors.push(`${redactUrl(url)}：${formatFetchError(error)}`);
    return null;
  }
}

async function aiFetch(url: string, init: RequestInit) {
  const dispatcher = getProxyAgent(url);
  return undiciFetch(url, dispatcher ? ({ ...init, dispatcher } as Parameters<typeof undiciFetch>[1]) : (init as Parameters<typeof undiciFetch>[1]));
}

function getProxyAgent(url: string) {
  const target = new URL(url);
  if (target.hostname === "localhost" || target.hostname === "127.0.0.1") return undefined;

  const proxyUrl =
    process.env.HTTPS_PROXY ||
    process.env.https_proxy ||
    process.env.HTTP_PROXY ||
    process.env.http_proxy ||
    process.env.ALL_PROXY ||
    process.env.all_proxy;

  return proxyUrl ? new ProxyAgent(proxyUrl) : undefined;
}

function formatFetchError(error: unknown) {
  if (!(error instanceof Error)) return "网络请求失败";
  const cause = error.cause instanceof Error ? `，原因：${error.cause.message}` : "";
  return `${error.message}${cause}`;
}

function redactUrl(url: string) {
  try {
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return url;
  }
}
