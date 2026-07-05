"use client";

import { useActionState } from "react";
import type { InsurancePolicy, InsuranceStatus, InsuranceType } from "@prisma/client";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { InsurancePolicyActionState } from "@/lib/insurance/actions";
import { insuranceStatusLabels, insuranceTypeLabels } from "@/lib/shared/labels";

type InsurancePolicyFormProps = {
  action: (state: InsurancePolicyActionState, formData: FormData) => Promise<InsurancePolicyActionState>;
  policy?: InsurancePolicy;
  submitLabel: string;
};

const insuranceTypes: InsuranceType[] = [
  "MILLION_MEDICAL",
  "CRITICAL_ILLNESS",
  "ACCIDENT",
  "TERM_LIFE",
  "ANNUITY",
  "EDUCATION",
  "PENSION",
  "AUTO",
  "HOME_PROPERTY",
  "OTHER"
];

const statuses: InsuranceStatus[] = ["ACTIVE", "EXPIRED", "PAID_UP", "SURRENDERED", "CLAIMED", "UNKNOWN"];

function toDateInput(value?: Date | null) {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

export function InsurancePolicyForm({ action, policy, submitLabel }: InsurancePolicyFormProps) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <Card>
      <CardHeader>
        <CardTitle>{policy ? "编辑保单" : "新增保单"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="grid gap-5">
          {state.error ? <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p> : null}

          <div className="grid gap-2">
            <Label htmlFor="policyName">保单名称</Label>
            <Input id="policyName" name="policyName" defaultValue={policy?.policyName ?? ""} required />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="insuranceCompany" label="保险公司" value={policy?.insuranceCompany} />
            <Field id="policyNumber" label="保单号" value={policy?.policyNumber} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="insuranceType">险种</Label>
              <Select id="insuranceType" name="insuranceType" defaultValue={policy?.insuranceType ?? "OTHER"}>
                {insuranceTypes.map((type) => (
                  <option key={type} value={type}>
                    {insuranceTypeLabels[type]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="status">当前状态</Label>
              <Select id="status" name="status" defaultValue={policy?.status ?? "UNKNOWN"}>
                {statuses.map((status) => (
                  <option key={status} value={status}>
                    {insuranceStatusLabels[status]}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="policyHolder" label="投保人" value={policy?.policyHolder} />
            <Field id="insuredPerson" label="被保人" value={policy?.insuredPerson} />
            <Field id="beneficiary" label="受益人" value={policy?.beneficiary} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <DateField id="effectiveDate" label="生效日期" value={policy?.effectiveDate} />
            <DateField id="expiryDate" label="到期日期" value={policy?.expiryDate} />
          </div>

          <div className="grid gap-2">
            <DateField id="nextPremiumDueDate" label="下次缴费 / 续费日期" value={policy?.nextPremiumDueDate} />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="paymentMethod" label="缴费方式" value={policy?.paymentMethod} />
            <Field id="annualPremium" label="年保费" type="number" step="0.01" value={policy?.annualPremium} />
            <Field id="coverageAmount" label="保额" type="number" step="0.01" value={policy?.coverageAmount} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="notes">备注</Label>
            <Textarea id="notes" name="notes" defaultValue={policy?.notes ?? ""} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="attachments">保单文件 PDF/JPG/PNG</Label>
            <Input id="attachments" name="attachments" type="file" accept=".pdf,.jpg,.jpeg,.png" multiple />
          </div>

          <Button className="w-full sm:w-fit" disabled={pending}>
            <Save className="h-4 w-4" />
            {pending ? "保存中" : submitLabel}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function Field({
  id,
  label,
  value,
  type = "text",
  step
}: {
  id: string;
  label: string;
  value?: string | number | null;
  type?: string;
  step?: string;
}) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} type={type} step={step} defaultValue={value ?? ""} />
    </div>
  );
}

function DateField({ id, label, value }: { id: string; label: string; value?: Date | null }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} type="date" defaultValue={toDateInput(value)} />
    </div>
  );
}
