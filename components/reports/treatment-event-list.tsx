import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { FileAsset, HealthReport, TreatmentEvent, TreatmentEventReport } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reportTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

type TreatmentEventWithReports = TreatmentEvent & {
  reports: Array<TreatmentEventReport & { report: HealthReport & { files: FileAsset[] } }>;
};

export function TreatmentEventList({ events }: { events: TreatmentEventWithReports[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>治疗事件</CardTitle>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无治疗事件。生成组合解读后会自动保存到这里。</p>
        ) : (
          <div className="space-y-4">
            {events.map((event) => (
              <article key={event.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{formatDate(event.eventDate)}</Badge>
                  <Link href={`/members/${event.memberId}/treatment-events/${event.id}`} className="font-semibold hover:text-primary">
                    {event.title}
                  </Link>
                </div>
                {event.context ? <p className="mt-2 text-sm text-muted-foreground">{event.context}</p> : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  {event.reports.map(({ report }) => (
                    <Badge key={report.id} className="bg-muted text-muted-foreground">
                      {reportTypeLabels[report.reportType]} · {report.title}
                    </Badge>
                  ))}
                </div>
                {event.aiSummary ? <div className="mt-3 whitespace-pre-wrap rounded-md bg-muted p-3 text-sm leading-6">{event.aiSummary}</div> : null}
                <div className="mt-4">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/members/${event.memberId}/treatment-events/${event.id}`}>
                      管理 / 追加资料
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
