"use client";

import { useActionState, useMemo, useState } from "react";
import { FileText, Image as ImageIcon, ScanText, UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/shared/utils";

export type MobileImportState = {
  error?: string;
  success?: string;
};

type MobileImportFormProps<TState extends MobileImportState> = {
  title: string;
  description: string;
  fileName: string;
  fileLabel: string;
  textName: string;
  textLabel: string;
  textPlaceholder: string;
  buttonLabel: string;
  pendingLabel?: string;
  disabledLabel?: string;
  enabled: boolean;
  action: (state: TState, formData: FormData) => Promise<TState>;
  multiple?: boolean;
  tone?: "scan" | "upload";
};

export function MobileImportForm<TState extends MobileImportState>({
  title,
  description,
  fileName,
  fileLabel,
  textName,
  textLabel,
  textPlaceholder,
  buttonLabel,
  pendingLabel = "识别中",
  disabledLabel = "未配置 AI Key",
  enabled,
  action,
  multiple = false,
  tone = "scan"
}: MobileImportFormProps<TState>) {
  const [state, formAction, pending] = useActionState<TState, FormData>(action, {} as Awaited<TState>);
  const [files, setFiles] = useState<File[]>([]);

  const fileSummary = useMemo(() => {
    if (files.length === 0) return "可拍照、从相册选择，或上传 PDF";
    return files.map((file) => `${file.name} · ${formatFileSize(file.size)}`).join("\n");
  }, [files]);

  const Icon = tone === "upload" ? UploadCloud : ScanText;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          <p className="rounded-md border bg-muted p-3 text-sm leading-6 text-muted-foreground">{description}</p>
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          {state.success ? <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{state.success}</p> : null}

          <div className="grid gap-2">
            <Label htmlFor={fileName}>{fileLabel}</Label>
            <label
              htmlFor={fileName}
              className={cn(
                "grid min-h-32 cursor-pointer place-items-center rounded-md border border-dashed bg-background px-4 py-5 text-center transition-colors",
                "hover:border-primary hover:bg-muted/50 focus-within:ring-2 focus-within:ring-ring"
              )}
            >
              <Input
                id={fileName}
                name={fileName}
                type="file"
                accept="image/*,.pdf,.jpg,.jpeg,.png,application/pdf"
                multiple={multiple}
                required
                className="sr-only"
                onChange={(event) => setFiles(Array.from(event.currentTarget.files ?? []))}
              />
              <span className="grid gap-2">
                <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-md bg-primary/10 text-primary">
                  {files.some((file) => file.type === "application/pdf") ? <FileText className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
                </span>
                <span className="text-sm font-medium">{files.length > 0 ? "已选择文件" : "点击上传或拍照"}</span>
                <span className="whitespace-pre-wrap text-xs leading-5 text-muted-foreground">{fileSummary}</span>
              </span>
            </label>
          </div>

          <div className="grid gap-2">
            <Label htmlFor={textName}>{textLabel}</Label>
            <Textarea id={textName} name={textName} placeholder={textPlaceholder} className="min-h-24" />
          </div>

          <Button className="h-11 w-full sm:w-fit" disabled={pending || !enabled}>
            <Icon className="h-4 w-4" />
            {enabled ? (pending ? pendingLabel : buttonLabel) : disabledLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function formatFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
