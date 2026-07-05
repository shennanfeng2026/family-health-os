import type { VaccinationRecord } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/shared/utils";

export function VaccinationList({ vaccinations }: { vaccinations: VaccinationRecord[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>疫苗记录</CardTitle>
      </CardHeader>
      <CardContent>
        {vaccinations.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无疫苗记录。</p>
        ) : (
          <div className="space-y-4">
            {vaccinations.map((vaccination) => (
              <article key={vaccination.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{vaccination.vaccineName}</Badge>
                  <span className="text-sm text-muted-foreground">接种：{formatDate(vaccination.vaccinationDate)}</span>
                </div>
                <p className="mt-3 text-sm">
                  下次接种：<span className="font-medium">{formatDate(vaccination.nextDueDate)}</span>
                </p>
                {vaccination.notes ? <p className="mt-2 text-sm text-muted-foreground">{vaccination.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
