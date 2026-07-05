import type { FamilyMember, FileAsset, HealthReport } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReportAnalysisButton } from "@/components/reports/report-analysis-button";
import { reportTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

type ReportListProps = {
  reports: Array<HealthReport & { files: FileAsset[]; member?: FamilyMember }>;
  aiEnabled?: boolean;
};

export function ReportList({ reports, aiEnabled = false }: ReportListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>检查报告</CardTitle>
      </CardHeader>
      <CardContent>
        {reports.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无报告。</p>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <article key={report.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{reportTypeLabels[report.reportType]}</Badge>
                  <time className="text-xs text-muted-foreground">{formatDate(report.reportDate)}</time>
                  {report.member ? <span className="text-xs text-muted-foreground">{report.member.name}</span> : null}
                </div>
                <h3 className="mt-3 font-semibold">{report.title}</h3>
                {report.summary ? <p className="mt-2 text-sm text-muted-foreground">{report.summary}</p> : null}
                {report.reportText ? <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{report.reportText}</p> : null}
                {report.aiAnalysis ? (
                  <p className="mt-3 whitespace-pre-wrap rounded-md bg-muted p-3 text-sm leading-6">{report.aiAnalysis}</p>
                ) : null}
                {report.files.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {report.files.map((file) => (
                      <Badge key={file.id} className="bg-muted text-muted-foreground">
                        {file.originalName}
                      </Badge>
                    ))}
                  </div>
                ) : null}
                <div className="mt-4">
                  <ReportAnalysisButton reportId={report.id} enabled={aiEnabled} />
                </div>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
