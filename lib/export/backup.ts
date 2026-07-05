import { prisma } from "@/lib/db/prisma";

export async function buildBackupPayload() {
  const [
    members,
    healthProfileEntries,
    physicalExams,
    medicalVisits,
    healthReports,
    vaccinations,
    medications,
    reminders,
    aiHealthSummaries,
    insurancePolicies,
    insurancePremiumReminders,
    insuranceClaims,
    files
  ] = await Promise.all([
    prisma.familyMember.findMany(),
    prisma.healthProfileEntry.findMany(),
    prisma.physicalExam.findMany(),
    prisma.medicalVisit.findMany(),
    prisma.healthReport.findMany(),
    prisma.vaccinationRecord.findMany(),
    prisma.medicationRecord.findMany(),
    prisma.reminder.findMany(),
    prisma.aiHealthSummary.findMany(),
    prisma.insurancePolicy.findMany(),
    prisma.insurancePremiumReminder.findMany(),
    prisma.insuranceClaim.findMany(),
    prisma.fileAsset.findMany()
  ]);

  return {
    exportedAt: new Date().toISOString(),
    app: "Family Life OS",
    version: 1,
    data: {
      members,
      healthProfileEntries,
      physicalExams,
      medicalVisits,
      healthReports,
      vaccinations,
      medications,
      reminders,
      aiHealthSummaries,
      insurancePolicies,
      insurancePremiumReminders,
      insuranceClaims,
      files
    }
  };
}
