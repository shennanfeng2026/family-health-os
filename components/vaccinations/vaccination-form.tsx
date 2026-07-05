"use client";

import { useActionState } from "react";
import { Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { VaccinationActionState } from "@/lib/vaccinations/actions";

export function VaccinationForm({
  action
}: {
  action: (state: VaccinationActionState, formData: FormData) => Promise<VaccinationActionState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>手动补录一条</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}
          <div className="grid gap-2">
            <Label htmlFor="vaccineName">疫苗名称</Label>
            <Input id="vaccineName" name="vaccineName" required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="vaccinationDate">接种日期</Label>
              <Input id="vaccinationDate" name="vaccinationDate" type="date" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="nextDueDate">下次接种日期</Label>
              <Input id="nextDueDate" name="nextDueDate" type="date" />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="notes">备注</Label>
            <Textarea id="notes" name="notes" />
          </div>
          <Button className="w-full sm:w-fit" disabled={pending}>
            <Syringe className="h-4 w-4" />
            {pending ? "保存中" : "保存疫苗记录"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
