"use client";

import { useActionState } from "react";
import { CheckCircle2, KeyRound, Save, Wifi } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { AiSettingsState } from "@/lib/settings/ai-actions";

type AiSettingsFormProps = {
  settings: {
    aiProvider: string;
    deepseekModel: string;
    openaiModel: string;
    openaiBaseUrl: string;
    openaiApiStyle: string;
    deepseekConfigured: boolean;
    deepseekKeyLabel: string;
    openaiConfigured: boolean;
    openaiKeyLabel: string;
    routeLabel: string;
  };
  action: (state: AiSettingsState, formData: FormData) => Promise<AiSettingsState>;
};

export function AiSettingsForm({ settings, action }: AiSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-primary" />
            模型路由
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          {state.success ? <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{state.success}</p> : null}
          <div className="rounded-md border bg-muted p-3 text-sm text-muted-foreground">
            当前状态：<span className="font-medium text-foreground">{settings.routeLabel}</span>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="aiProvider">路由模式</Label>
            <Select id="aiProvider" name="aiProvider" defaultValue={settings.aiProvider}>
              <option value="deepseek">DeepSeek 优先，GPT 兜底</option>
              <option value="openai">只使用中转站 / OpenAI 兼容模型</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>DeepSeek</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <ConfigState configured={settings.deepseekConfigured} />
            <div className="grid gap-2">
              <Label htmlFor="deepseekApiKey">DeepSeek Key</Label>
              <Input
                id="deepseekApiKey"
                name="deepseekApiKey"
                type="password"
                autoComplete="off"
                placeholder={settings.deepseekConfigured ? `${settings.deepseekKeyLabel}，留空表示不修改` : "粘贴 DeepSeek Key"}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="deepseekModel">DeepSeek 模型</Label>
              <Input id="deepseekModel" name="deepseekModel" defaultValue={settings.deepseekModel} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>中转站 GPT</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <ConfigState configured={settings.openaiConfigured} />
            <div className="grid gap-2">
              <Label htmlFor="openaiApiKey">中转站 Key</Label>
              <Input
                id="openaiApiKey"
                name="openaiApiKey"
                type="password"
                autoComplete="off"
                placeholder={settings.openaiConfigured ? `${settings.openaiKeyLabel}，留空表示不修改` : "粘贴中转站 Key"}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="openaiModel">模型</Label>
              <Input id="openaiModel" name="openaiModel" defaultValue={settings.openaiModel} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="openaiBaseUrl">中转站地址</Label>
              <Input id="openaiBaseUrl" name="openaiBaseUrl" placeholder="https://example.com/v1" defaultValue={settings.openaiBaseUrl} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="openaiApiStyle">接口类型</Label>
              <Select id="openaiApiStyle" name="openaiApiStyle" defaultValue={settings.openaiApiStyle}>
                <option value="chat">Chat Completions（大多数中转站）</option>
                <option value="responses">Responses（支持文件直读时使用）</option>
              </Select>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button name="intent" value="save" disabled={pending}>
          <Save className="h-4 w-4" />
          {pending ? "保存中" : "保存配置"}
        </Button>
        <Button name="intent" value="test" variant="outline" disabled={pending}>
          <Wifi className="h-4 w-4" />
          保存并测试连接
        </Button>
      </div>
    </form>
  );
}

function ConfigState({ configured }: { configured: boolean }) {
  return (
    <p className="flex items-center gap-2 rounded-md border bg-muted px-3 py-2 text-sm text-muted-foreground">
      <CheckCircle2 className={configured ? "h-4 w-4 text-primary" : "h-4 w-4"} />
      {configured ? "已配置" : "未配置"}
    </p>
  );
}
