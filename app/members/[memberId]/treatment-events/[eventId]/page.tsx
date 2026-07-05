import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { TreatmentEventAttachForm } from "@/components/reports/treatment-event-attach-form";
import { TreatmentEventDetail } from "@/components/reports/treatment-event-detail";
import { TreatmentEventEditForm } from "@/components/reports/treatment-event-edit-form";
import { attachItemsToTreatmentEvent, updateTreatmentEvent } from "@/lib/reports/actions";
import { getTreatmentEventAttachOptions, getTreatmentEventById } from "@/lib/reports/queries";

type TreatmentEventPageProps = {
  params: Promise<{ memberId: string; eventId: string }>;
};

export default async function TreatmentEventPage({ params }: TreatmentEventPageProps) {
  const { memberId, eventId } = await params;
  const [event, options] = await Promise.all([getTreatmentEventById(eventId), getTreatmentEventAttachOptions(memberId)]);

  if (!event || event.memberId !== memberId) {
    notFound();
  }

  const attachAction = attachItemsToTreatmentEvent.bind(null, event.id, memberId);
  const editAction = updateTreatmentEvent.bind(null, event.id, memberId);

  return (
    <>
      <PageHeader title="治疗事件" description={`${event.member.name} · 可继续追加报告、就诊、体检和用药资料。`} />
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <TreatmentEventDetail event={event} />
        <div className="grid gap-6">
          <TreatmentEventEditForm event={event} action={editAction} />
          <TreatmentEventAttachForm
            action={attachAction}
            options={options}
            attached={{
              reportIds: event.reports.map((item) => item.reportId),
              visitIds: event.visits.map((item) => item.visitId),
              examIds: event.exams.map((item) => item.examId),
              medicationIds: event.medications.map((item) => item.medicationId)
            }}
          />
        </div>
      </section>
    </>
  );
}
