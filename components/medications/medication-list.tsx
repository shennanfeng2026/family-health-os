import type { MedicationRecord } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/shared/utils";

export function MedicationList({ medications }: { medications: MedicationRecord[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>用药记录</CardTitle>
      </CardHeader>
      <CardContent>
        {medications.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无用药记录。</p>
        ) : (
          <div className="space-y-4">
            {medications.map((medication) => (
              <article key={medication.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{medication.medicineName}</Badge>
                  <Badge className={medication.isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}>
                    {medication.isActive ? "当前用药" : "已结束"}
                  </Badge>
                </div>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>剂量：{medication.dosage || "未填写"}</div>
                  <div>频率：{medication.frequency || "未填写"}</div>
                  <div>开始：{formatDate(medication.startDate)}</div>
                  <div>结束：{formatDate(medication.endDate)}</div>
                </dl>
                {medication.notes ? <p className="mt-2 text-sm text-muted-foreground">{medication.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
