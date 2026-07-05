import type { InsurancePolicy, InsurancePremiumReminder } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/shared/utils";

export function PremiumReminderList({
  reminders
}: {
  reminders: Array<InsurancePremiumReminder & { policy: InsurancePolicy }>;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>未来 30 天待处理事项</CardTitle>
      </CardHeader>
      <CardContent>
        {reminders.length === 0 ? (
          <p className="text-sm text-muted-foreground">未来 30 天暂无保费/续保事项。</p>
        ) : (
          <div className="space-y-3">
            {reminders.map((reminder) => (
              <article key={reminder.id} className="rounded-md border p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{formatDate(reminder.dueDate)}</Badge>
                  <span className="font-medium">{reminder.title}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {reminder.policy.policyName}
                  {reminder.amount ? ` · ¥${reminder.amount}` : ""}
                </p>
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
