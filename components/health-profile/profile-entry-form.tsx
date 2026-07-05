"use client";

import { useActionState } from "react";
import type {
  HealthProfileCertainty,
  HealthProfileEntry,
  HealthProfileFrequency,
  HealthProfileSeverity,
  HealthProfileSource,
  HealthProfileTimePrecision,
  HealthProfileType
} from "@prisma/client";
import { Plus, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  healthProfileCertaintyLabels,
  healthProfileFrequencyLabels,
  healthProfileSeverityLabels,
  healthProfileSourceLabels,
  healthProfileTimePrecisionLabels,
  healthProfileTypeLabels
} from "@/lib/shared/labels";
import type { HealthProfileActionState } from "@/lib/health-profile/actions";

type ProfileEntryFormProps = {
  action: (state: HealthProfileActionState, formData: FormData) => Promise<HealthProfileActionState>;
  entry?: HealthProfileEntry;
  title?: string;
  submitLabel?: string;
};

const types: HealthProfileType[] = [
  "PAST_ILLNESS",
  "ALLERGY",
  "SURGERY",
  "FAMILY_HISTORY",
  "LONG_TERM_MEDICATION",
  "OTHER"
];

const certainties: HealthProfileCertainty[] = ["CONFIRMED", "SUSPECTED", "SELF_OBSERVED", "FAMILY_REPORTED", "UNCERTAIN"];
const sources: HealthProfileSource[] = ["HOSPITAL", "CHECKUP", "SELF_OBSERVATION", "FAMILY_DESCRIPTION", "MEDICATION_REACTION", "OTHER", "UNKNOWN"];
const timePrecisions: HealthProfileTimePrecision[] = ["EXACT_DATE", "YEAR_MONTH", "YEAR_ONLY", "APPROXIMATE", "UNKNOWN"];
const severities: HealthProfileSeverity[] = ["MILD", "MODERATE", "SEVERE", "UNKNOWN"];
const frequencies: HealthProfileFrequency[] = ["ONCE", "OCCASIONAL", "SEASONAL", "RECURRENT", "CHRONIC", "RESOLVED", "UNKNOWN"];

const typeGuides: Record<HealthProfileType, { title: string; placeholder: string }> = {
  PAST_ILLNESS: {
    title: "疾病名称，例如：鼻炎、结石病、高血压",
    placeholder: "建议格式：起始时间/发现时间；主要表现；是否仍在持续；目前控制情况；相关检查或治疗。"
  },
  ALLERGY: {
    title: "过敏源，例如：花粉、青霉素、海鲜",
    placeholder: "建议格式：过敏源；反应表现；首次发现时间；严重程度；是否就医确认；需要避免的事项。"
  },
  SURGERY: {
    title: "手术名称，例如：阑尾切除、ESD、结石手术",
    placeholder: "建议格式：手术时间；医院/科室；手术原因；术后情况；复查安排。"
  },
  FAMILY_HISTORY: {
    title: "家族病史，例如：胃病、糖尿病、肿瘤史",
    placeholder: "建议格式：亲属关系；疾病名称；发病年龄或大致时间；是否有明确诊断；与本人相关的关注点。"
  },
  LONG_TERM_MEDICATION: {
    title: "长期用药名称，例如：降压药、抗过敏药",
    placeholder: "建议格式：药名；开始时间；用途；频率；是否仍在使用；开药医生或医院。"
  },
  OTHER: {
    title: "标题",
    placeholder: "请尽量写清楚时间、原因、表现、处理方式和当前状态。"
  }
};

export function ProfileEntryForm({ action, entry, title = "添加健康档案", submitLabel }: ProfileEntryFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const guide = entry ? typeGuides[entry.type] : typeGuides.PAST_ILLNESS;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          {state.success ? <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{state.success}</p> : null}
          <p className="rounded-md bg-muted px-3 py-2 text-sm leading-6 text-muted-foreground">
            可以写大概、疑似或本人观察，不需要医院确诊后才能记录；后续拿到报告时再回来补充即可。
          </p>
          <div className="grid gap-2">
            <Label htmlFor="type">类型</Label>
            <Select id="type" name="type" defaultValue={entry?.type ?? "PAST_ILLNESS"}>
              {types.map((type) => (
                <option key={type} value={type}>
                  {healthProfileTypeLabels[type]}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="title">标题</Label>
            <Input id="title" name="title" required defaultValue={entry?.title ?? ""} placeholder={guide.title} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="occurredAt">日期</Label>
            <Input id="occurredAt" name="occurredAt" type="date" defaultValue={entry?.occurredAt?.toISOString().slice(0, 10) ?? ""} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="timePrecision">时间精度</Label>
              <Select id="timePrecision" name="timePrecision" defaultValue={entry?.timePrecision ?? "UNKNOWN"}>
                {timePrecisions.map((precision) => (
                  <option key={precision} value={precision}>
                    {healthProfileTimePrecisionLabels[precision]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="approximateTime">大概时间</Label>
              <Input
                id="approximateTime"
                name="approximateTime"
                defaultValue={entry?.approximateTime ?? ""}
                placeholder="例如：2017年春季、2000年前后、小时候"
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="certainty">确认程度</Label>
              <Select id="certainty" name="certainty" defaultValue={entry?.certainty ?? "UNCERTAIN"}>
                {certainties.map((certainty) => (
                  <option key={certainty} value={certainty}>
                    {healthProfileCertaintyLabels[certainty]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="source">信息来源</Label>
              <Select id="source" name="source" defaultValue={entry?.source ?? "UNKNOWN"}>
                {sources.map((source) => (
                  <option key={source} value={source}>
                    {healthProfileSourceLabels[source]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="severity">严重程度</Label>
              <Select id="severity" name="severity" defaultValue={entry?.severity ?? "UNKNOWN"}>
                {severities.map((severity) => (
                  <option key={severity} value={severity}>
                    {healthProfileSeverityLabels[severity]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="frequency">出现频率</Label>
              <Select id="frequency" name="frequency" defaultValue={entry?.frequency ?? "UNKNOWN"}>
                {frequencies.map((frequency) => (
                  <option key={frequency} value={frequency}>
                    {healthProfileFrequencyLabels[frequency]}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="relatedPeople">相关家人</Label>
            <Input id="relatedPeople" name="relatedPeople" defaultValue={entry?.relatedPeople ?? ""} placeholder="例如：外祖父、母亲、父亲一系" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">结构化详情</Label>
            <Textarea id="description" name="description" required defaultValue={entry?.description ?? ""} placeholder={guide.placeholder} />
          </div>
          <Button className="w-full sm:w-fit" disabled={pending}>
            {entry ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {pending ? "保存中" : submitLabel ?? (entry ? "保存修改" : "添加记录")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
