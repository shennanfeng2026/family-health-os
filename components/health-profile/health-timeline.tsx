import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/shared/utils";

export type HealthTimelineItem = {
  id: string;
  source: string;
  title: string;
  description: string;
  occurredAt: Date | null;
};

type HealthTimelineProps = {
  entries: HealthTimelineItem[];
};

export function HealthTimeline({ entries }: HealthTimelineProps) {
  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-6 text-sm text-muted-foreground">
        暂无健康档案记录。
      </div>
    );
  }

  return (
    <ol className="space-y-4">
      {entries.map((entry) => (
        <li key={entry.id} className="relative rounded-lg border bg-card p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{entry.source}</Badge>
            <time className="text-xs text-muted-foreground">{entry.occurredAt ? formatDate(entry.occurredAt) : "日期未填写"}</time>
          </div>
          <h3 className="mt-3 text-base font-semibold">{entry.title}</h3>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{entry.description}</p>
        </li>
      ))}
    </ol>
  );
}
