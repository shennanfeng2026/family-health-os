import { prisma } from "@/lib/db/prisma";
import { formatDate } from "@/lib/shared/utils";

function escapePdfText(value: string) {
  return value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
}

function buildPdf(lines: string[]) {
  const content = lines
    .slice(0, 46)
    .map((line, index) => `BT /F1 11 Tf 50 ${780 - index * 16} Td (${escapePdfText(line)}) Tj ET`)
    .join("\n");

  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj",
    "4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj",
    `5 0 obj << /Length ${Buffer.byteLength(content)} >> stream\n${content}\nendstream endobj`
  ];

  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const object of objects) {
    offsets.push(Buffer.byteLength(pdf));
    pdf += `${object}\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets
    .slice(1)
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
    .join("");
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf);
}

export async function buildHealthSummaryPdf() {
  const members = await prisma.familyMember.findMany({
    include: {
      physicalExams: { orderBy: { examDate: "desc" }, take: 1 },
      medications: { where: { isActive: true }, take: 5 },
      vaccinations: { orderBy: { vaccinationDate: "desc" }, take: 5 }
    },
    orderBy: { createdAt: "asc" }
  });

  const lines = [
    "Family Health OS - Health Summary",
    `Generated at: ${formatDate(new Date())}`,
    "",
    ...members.flatMap((member) => {
      const latestExam = member.physicalExams[0];
      return [
        `Member: ${member.name}`,
        `Birth date: ${formatDate(member.birthDate)}`,
        `Height/Weight: ${member.heightCm ?? "-"} cm / ${member.weightKg ?? "-"} kg`,
        `Latest exam: ${latestExam ? formatDate(latestExam.examDate) : "-"}`,
        `BMI: ${latestExam?.bmi ?? "-"}`,
        `Active medications: ${member.medications.map((item) => item.medicineName).join(", ") || "-"}`,
        `Recent vaccines: ${member.vaccinations.map((item) => item.vaccineName).join(", ") || "-"}`,
        ""
      ];
    })
  ];

  return buildPdf(lines);
}
