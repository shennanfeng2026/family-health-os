import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

type FileRouteProps = {
  params: Promise<{ fileId: string }>;
};

export async function GET(_: Request, { params }: FileRouteProps) {
  const { fileId } = await params;
  const file = await prisma.fileAsset.findUnique({
    where: { id: fileId }
  });

  if (!file) {
    return new NextResponse("Not found", { status: 404 });
  }

  const absolutePath = path.join(process.cwd(), file.path);
  const bytes = await readFile(absolutePath);

  return new NextResponse(bytes, {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Length": String(file.sizeBytes),
      "Cache-Control": "private, max-age=3600"
    }
  });
}
