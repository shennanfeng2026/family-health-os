import { PageHeader } from "@/components/layout/page-header";
import { ReminderList } from "@/components/reminders/reminder-list";
import { getUpcomingReminders } from "@/lib/reminders/queries";

export default async function RemindersPage() {
  const reminders = await getUpcomingReminders(50);

  return (
    <>
      <PageHeader title="提醒中心" description="集中查看疫苗、用药、复诊和体检提醒。" />
      <ReminderList reminders={reminders} />
    </>
  );
}
