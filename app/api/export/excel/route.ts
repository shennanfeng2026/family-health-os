import { NextResponse } from "next/server";
import { buildExcelXml } from "@/lib/export/excel";

export async function GET() {
  const xml = await buildExcelXml();
  const filename = `family-health-os-${new Date().toISOString().slice(0, 10)}.xls`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/vnd.ms-excel; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
