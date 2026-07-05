import { NextResponse } from "next/server";
import { buildBackupPayload } from "@/lib/export/backup";

export async function GET() {
  const payload = await buildBackupPayload();
  const filename = `family-health-os-backup-${new Date().toISOString().slice(0, 10)}.json`;

  return new NextResponse(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
