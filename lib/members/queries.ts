import { prisma } from "@/lib/db/prisma";

export async function getMembers() {
  const members = await prisma.familyMember.findMany({
    where: {
      id: { not: "insurance" }
    },
    orderBy: [{ relationship: "asc" }, { createdAt: "desc" }],
    include: {
      healthProfileEntries: {
        orderBy: { occurredAt: "desc" },
        take: 3
      },
      physicalExams: {
        orderBy: { examDate: "desc" },
        take: 1
      }
    }
  });

  const avatarIds = members.map((member) => member.avatarFileId).filter(Boolean) as string[];
  const avatars = await prisma.fileAsset.findMany({
    where: { id: { in: avatarIds } }
  });
  const avatarMap = new Map(avatars.map((avatar) => [avatar.id, avatar]));

  return members.map((member) => ({
    ...member,
    avatarFile: member.avatarFileId ? avatarMap.get(member.avatarFileId) ?? null : null
  }));
}

export async function getMemberById(memberId: string) {
  const member = await prisma.familyMember.findUnique({
    where: { id: memberId },
    include: {
      healthProfileEntries: {
        orderBy: [{ occurredAt: "desc" }, { createdAt: "desc" }]
      },
      physicalExams: {
        orderBy: { examDate: "desc" },
        take: 10
      },
      medicalVisits: {
        orderBy: { visitDate: "desc" },
        take: 10
      },
      healthReports: {
        orderBy: { reportDate: "desc" },
        take: 10,
        include: { files: true }
      },
      treatmentEvents: {
        orderBy: { eventDate: "desc" },
        take: 10,
        include: {
          reports: true,
          visits: true,
          exams: true,
          medications: true
        }
      },
      medications: {
        orderBy: { startDate: "desc" },
        take: 10
      },
      vaccinations: {
        orderBy: { vaccinationDate: "desc" },
        take: 10
      }
    }
  });

  if (!member) return null;

  const avatarFile = member.avatarFileId
    ? await prisma.fileAsset.findUnique({
        where: { id: member.avatarFileId }
      })
    : null;

  return {
    ...member,
    avatarFile
  };
}

export async function getDashboardStats() {
  const [memberCount, latestExam, profileEntryCount, reportCount, visitCount, activeMedicationCount, upcomingReminderCount, premiumTodoCount] =
    await Promise.all([
    prisma.familyMember.count({ where: { id: { not: "insurance" } } }),
    prisma.physicalExam.findFirst({
      orderBy: { examDate: "desc" },
      include: { member: true }
    }),
    prisma.healthProfileEntry.count(),
    prisma.healthReport.count(),
    prisma.medicalVisit.count(),
    prisma.medicationRecord.count({ where: { isActive: true } }),
    prisma.reminder.count({ where: { isCompleted: false } }),
    prisma.insurancePremiumReminder.count({
      where: {
        isCompleted: false,
        dueDate: {
          gte: new Date(),
          lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      }
    })
  ]);

  return {
    memberCount,
    latestExam,
    profileEntryCount,
    reportCount,
    visitCount,
    activeMedicationCount,
    upcomingReminderCount,
    premiumTodoCount
  };
}
