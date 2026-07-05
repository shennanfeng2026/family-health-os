import { prisma } from "@/lib/db/prisma";

export async function getInsuranceClaims() {
  return prisma.insuranceClaim.findMany({
    orderBy: { incidentDate: "desc" },
    include: { files: true }
  });
}
