import type { FamilyMember, Reminder } from "@prisma/client";
import { CalendarClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { reminderTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

export function ReminderList({ reminders }: { reminders: Array<Reminder & { member: FamilyMember }> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-primary" />
          即将到来的提醒
        </CardTitle>
      </CardHeader>
      <CardContent>
        {reminders.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无提醒。</p>
        ) : (
          <div className="space-y-4">
            {reminders.map((reminder) => (
              <article key={reminder.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{reminderTypeLabels[reminder.type]}</Badge>
                  <span className="text-sm font-medium">{reminder.member.name}</span>
                  <time className="text-xs text-muted-foreground">{formatDate(reminder.remindAt)}</time>
                </div>
                <h3 className="mt-3 font-semibold">{reminder.title}</h3>
                {reminder.description ? <p className="mt-2 text-sm text-muted-foreground">{reminder.description}</p> : null}
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
