"use client";

import { useActionState } from "react";
import type { TreatmentEvent } from "@prisma/client";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ReportActionState } from "@/lib/reports/actions";

export function TreatmentEventEditForm({
  event,
  action
}: {
  event: TreatmentEvent;
  action: (state: ReportActionState, formData: FormData) => Promise<ReportActionState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>编辑治疗事件</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-4">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          {state.success ? <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">{state.success}</p> : null}
          <div className="grid gap-2">
            <Label htmlFor="title">事件名称</Label>
            <Input id="title" name="title" defaultValue={event.title} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="eventDate">事件日期</Label>
            <Input id="eventDate" name="eventDate" type="date" defaultValue={event.eventDate.toISOString().slice(0, 10)} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="context">本次背景</Label>
            <Textarea id="context" name="context" defaultValue={event.context ?? ""} className="min-h-24" />
          </div>
          <Button className="h-11 w-full sm:w-fit" disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "保存中" : "保存修改"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
