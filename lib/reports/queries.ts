import { prisma } from "@/lib/db/prisma";

export async function getReportsByMember(memberId: string) {
  return prisma.healthReport.findMany({
    where: { memberId },
    orderBy: { reportDate: "desc" },
    include: { files: true }
  });
}

export async function getTreatmentEventsByMember(memberId: string) {
  return prisma.treatmentEvent.findMany({
    where: { memberId },
    orderBy: { eventDate: "desc" },
    include: {
      reports: {
        include: {
          report: {
            include: {
              files: true
            }
          }
        },
        orderBy: {
          createdAt: "asc"
        }
      }
    }
  });
}

export async function getTreatmentEventById(eventId: string) {
  return prisma.treatmentEvent.findUnique({
    where: { id: eventId },
    include: {
      member: true,
      reports: {
        include: {
          report: {
            include: { files: true }
          }
        },
        orderBy: { createdAt: "asc" }
      },
      visits: {
        include: {
          visit: {
            include: { files: true }
          }
        },
        orderBy: { createdAt: "asc" }
      },
      exams: {
        include: {
          exam: true
        },
        orderBy: { createdAt: "asc" }
      },
      medications: {
        include: {
          medication: true
        },
        orderBy: { createdAt: "asc" }
      }
    }
  });
}

export async function getTreatmentEventAttachOptions(memberId: string) {
  const [reports, visits, exams, medications] = await Promise.all([
    prisma.healthReport.findMany({
      where: { memberId },
      orderBy: { reportDate: "desc" },
      include: { files: true }
    }),
    prisma.medicalVisit.findMany({
      where: { memberId },
      orderBy: { visitDate: "desc" },
      include: { files: true }
    }),
    prisma.physicalExam.findMany({
      where: { memberId },
      orderBy: { examDate: "desc" }
    }),
    prisma.medicationRecord.findMany({
      where: { memberId },
      orderBy: { startDate: "desc" }
    })
  ]);

  return { reports, visits, exams, medications };
}

export async function getAllReports() {
  return prisma.healthReport.findMany({
    orderBy: { reportDate: "desc" },
    include: {
      member: true,
      files: true
    }
  });
}
