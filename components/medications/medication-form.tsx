"use client";

import { useActionState } from "react";
import { Pill } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { MedicationActionState } from "@/lib/medications/actions";

export function MedicationForm({
  action
}: {
  action: (state: MedicationActionState, formData: FormData) => Promise<MedicationActionState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>新增用药记录</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          <div className="grid gap-2">
            <Label htmlFor="medicineName">药品名称</Label>
            <Input id="medicineName" name="medicineName" placeholder="例如：布洛芬、氯雷他定" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="dosage">剂量（默认按说明/医嘱）</Label>
              <Input id="dosage" name="dosage" placeholder="可不填" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="frequency">频率（默认按说明/医嘱）</Label>
              <Input id="frequency" name="frequency" placeholder="可不填" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="startDate">开始时间（默认今天）</Label>
              <Input id="startDate" name="startDate" type="date" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="endDate">结束时间</Label>
              <Input id="endDate" name="endDate" type="date" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">备注</Label>
            <Textarea id="notes" name="notes" />
          </div>
          <Button className="w-full sm:w-fit" disabled={pending}>
            <Pill className="h-4 w-4" />
            {pending ? "保存中" : "保存用药记录"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
