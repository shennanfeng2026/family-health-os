"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ClaimActionState } from "@/lib/claims/actions";

export function ClaimForm({ action }: { action: (state: ClaimActionState, formData: FormData) => Promise<ClaimActionState> }) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>新增理赔档案</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="incidentDate" label="出险日期" type="date" required />
            <Field id="claimantName" label="出险人" required />
            <Field id="insuranceCompany" label="保险公司" />
            <Field id="insuranceProduct" label="保险产品" />
            <Field id="requestedAmount" label="申请金额" type="number" step="0.01" />
            <Field id="paidAmount" label="实赔金额" type="number" step="0.01" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">理赔资料 / 备注</Label>
            <Textarea id="notes" name="notes" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="attachments">理赔资料 PDF/JPG/PNG</Label>
            <Input id="attachments" name="attachments" type="file" accept=".pdf,.jpg,.jpeg,.png" multiple />
          </div>
          <Button className="w-full sm:w-fit" disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "保存中" : "保存理赔档案"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  id,
  label,
  type = "text",
  step,
  required = false
}: {
  id: string;
  label: string;
  type?: string;
  step?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} type={type} step={step} required={required} />
    </div>
  );
}
