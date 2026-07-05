import { buildBackupPayload } from "@/lib/export/backup";

function escapeXml(value: unknown) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function worksheet(name: string, rows: Array<Record<string, unknown>>) {
  const keys = Array.from(new Set(rows.flatMap((row) => Object.keys(row))));
  const tableRows = [
    `<Row>${keys.map((key) => `<Cell><Data ss:Type="String">${escapeXml(key)}</Data></Cell>`).join("")}</Row>`,
    ...rows.map((row) => `<Row>${keys.map((key) => `<Cell><Data ss:Type="String">${escapeXml(row[key])}</Data></Cell>`).join("")}</Row>`)
  ].join("");

  return `<Worksheet ss:Name="${escapeXml(name)}"><Table>${tableRows}</Table></Worksheet>`;
}

export async function buildExcelXml() {
  const backup = await buildBackupPayload();
  const data = backup.data;

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
${worksheet("家庭成员", data.members)}
${worksheet("健康档案", data.healthProfileEntries)}
${worksheet("体检记录", data.physicalExams)}
${worksheet("就诊记录", data.medicalVisits)}
${worksheet("检查报告", data.healthReports)}
${worksheet("疫苗记录", data.vaccinations)}
${worksheet("用药记录", data.medications)}
${worksheet("提醒", data.reminders)}
${worksheet("保险档案", data.insurancePolicies)}
${worksheet("保费提醒", data.insurancePremiumReminders)}
${worksheet("理赔档案", data.insuranceClaims)}
</Workbook>`;
}
