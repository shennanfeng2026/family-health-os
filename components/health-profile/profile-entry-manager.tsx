import type { HealthProfileEntry } from "@prisma/client";
import { ProfileEntryForm } from "@/components/health-profile/profile-entry-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateHealthProfileEntry } from "@/lib/health-profile/actions";
import {
  healthProfileCertaintyLabels,
  healthProfileFrequencyLabels,
  healthProfileSeverityLabels,
  healthProfileSourceLabels,
  healthProfileTypeLabels
} from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

export function ProfileEntryManager({ memberId, entries }: { memberId: string; entries: HealthProfileEntry[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>健康档案维护</CardTitle>
      </CardHeader>
      <CardContent>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无可维护的健康档案。</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <details key={entry.id} className="rounded-md border bg-background">
                <summary className="cursor-pointer list-none p-4">
                  <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                    <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground">{healthProfileTypeLabels[entry.type]}</span>
                    <span>{entry.approximateTime || formatDate(entry.occurredAt)}</span>
                    <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                      {healthProfileCertaintyLabels[entry.certainty]}
                    </span>
                    {entry.source !== "UNKNOWN" ? (
                      <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                        {healthProfileSourceLabels[entry.source]}
                      </span>
                    ) : null}
                    {entry.frequency !== "UNKNOWN" ? (
                      <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                        {healthProfileFrequencyLabels[entry.frequency]}
                      </span>
                    ) : null}
                    {entry.severity !== "UNKNOWN" ? (
                      <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
                        {healthProfileSeverityLabels[entry.severity]}
                      </span>
                    ) : null}
                  </div>
                  <h3 className="mt-2 font-semibold">{entry.title}</h3>
                  {entry.relatedPeople ? <p className="mt-1 text-xs text-muted-foreground">相关家人：{entry.relatedPeople}</p> : null}
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{entry.description}</p>
                </summary>
                <div className="border-t p-4">
                  <ProfileEntryForm
                    action={updateHealthProfileEntry.bind(null, memberId, entry.id)}
                    entry={entry}
                    title="编辑健康档案"
                    submitLabel="保存修改"
                  />
                </div>
              </details>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
