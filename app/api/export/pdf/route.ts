import { NextResponse } from "next/server";
import { buildHealthSummaryPdf } from "@/lib/export/pdf";

export async function GET() {
  const pdf = await buildHealthSummaryPdf();
  const filename = `family-health-os-summary-${new Date().toISOString().slice(0, 10)}.pdf`;

  return new NextResponse(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
