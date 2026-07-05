import type { FileAsset, MedicalVisit } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fileTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

export function VisitList({ visits }: { visits: Array<MedicalVisit & { files: FileAsset[] }> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>就诊记录</CardTitle>
      </CardHeader>
      <CardContent>
        {visits.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无就诊记录。</p>
        ) : (
          <div className="space-y-4">
            {visits.map((visit) => (
              <article key={visit.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{formatDate(visit.visitDate)}</Badge>
                  {visit.hospital ? <span className="text-sm font-medium">{visit.hospital}</span> : null}
                  {visit.department ? <span className="text-sm text-muted-foreground">{visit.department}</span> : null}
                </div>
                {visit.chiefComplaint ? <p className="mt-3 text-sm">主诉：{visit.chiefComplaint}</p> : null}
                {visit.diagnosis ? <p className="mt-2 text-sm">诊断：{visit.diagnosis}</p> : null}
                {visit.treatmentPlan ? <p className="mt-2 text-sm text-muted-foreground">方案：{visit.treatmentPlan}</p> : null}
                {visit.files.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {visit.files.map((file) => (
                      <Badge key={file.id} className="bg-muted text-muted-foreground">
                        {file.originalName} · {fileTypeLabels[file.fileType]}
                      </Badge>
                    ))}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
