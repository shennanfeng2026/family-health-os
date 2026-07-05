"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { VisitActionState } from "@/lib/visits/actions";

export function VisitForm({ action }: { action: (state: VisitActionState, formData: FormData) => Promise<VisitActionState> }) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>手动补录就诊</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="visitDate" label="就诊日期" type="date" required />
            <Field id="hospital" label="医院" />
            <Field id="department" label="科室" />
            <Field id="doctor" label="医生" />
          </div>
          <Area id="chiefComplaint" label="主诉" />
          <Area id="diagnosis" label="诊断结果" />
          <Area id="treatmentPlan" label="用药方案" />
          <Area id="notes" label="备注" />
          <div className="grid gap-2">
            <Label htmlFor="attachments">附件 PDF/JPG/PNG</Label>
            <Input id="attachments" name="attachments" type="file" accept=".pdf,.jpg,.jpeg,.png" multiple />
          </div>
          <Button className="w-full sm:w-fit" disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "保存中" : "保存就诊记录"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ id, label, type = "text", required = false }: { id: string; label: string; type?: string; required?: boolean }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} type={type} required={required} />
    </div>
  );
}

function Area({ id, label }: { id: string; label: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Textarea id={id} name={id} />
    </div>
  );
}
