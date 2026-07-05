"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ExamActionState } from "@/lib/exams/actions";

type ExamFormProps = {
  action: (state: ExamActionState, formData: FormData) => Promise<ExamActionState>;
};

export function ExamForm({ action }: ExamFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>手动补录体检</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          <div className="grid gap-2">
            <Label htmlFor="examDate">体检日期</Label>
            <Input id="examDate" name="examDate" type="date" required />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="heightCm" label="身高 cm" />
            <Field id="weightKg" label="体重 kg" />
            <Field id="fastingGlucose" label="空腹血糖" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="systolicBp" label="收缩压" step="1" />
            <Field id="diastolicBp" label="舒张压" step="1" />
            <Field id="hba1c" label="糖化血红蛋白" />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="totalCholesterol" label="总胆固醇" />
            <Field id="triglycerides" label="甘油三酯" />
            <Field id="uricAcid" label="尿酸" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="ldl" label="LDL" />
            <Field id="hdl" label="HDL" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="liverFunction">肝功能</Label>
              <Textarea id="liverFunction" name="liverFunction" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="kidneyFunction">肾功能</Label>
              <Textarea id="kidneyFunction" name="kidneyFunction" />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">备注</Label>
            <Textarea id="notes" name="notes" />
          </div>

          <Button className="w-full sm:w-fit" disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "保存中" : "保存体检记录"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({ id, label, step = "0.1" }: { id: string; label: string; step?: string }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} type="number" step={step} />
    </div>
  );
}
