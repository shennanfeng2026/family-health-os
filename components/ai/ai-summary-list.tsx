import type { AiHealthSummary } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/shared/utils";

export function AiSummaryList({ summaries }: { summaries: AiHealthSummary[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>历史 AI 总结</CardTitle>
      </CardHeader>
      <CardContent>
        {summaries.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无 AI 总结。</p>
        ) : (
          <div className="space-y-4">
            {summaries.map((summary) => (
              <article key={summary.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{summary.title}</Badge>
                  <time className="text-xs text-muted-foreground">{formatDate(summary.generatedAt)}</time>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6">{summary.summary}</p>
                <p className="mt-3 rounded-md bg-muted p-3 text-xs text-muted-foreground">{summary.disclaimer}</p>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
