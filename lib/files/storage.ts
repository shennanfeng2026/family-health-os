import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { FileType } from "@prisma/client";

const allowedMimeTypes = new Map([
  ["application/pdf", FileType.PDF],
  ["image/jpeg", FileType.JPG],
  ["image/png", FileType.PNG]
]);

export function getFileType(mimeType: string) {
  return allowedMimeTypes.get(mimeType) ?? FileType.OTHER;
}

export function assertAllowedFile(file: File, options?: { imageOnly?: boolean }) {
  if (options?.imageOnly && !["image/jpeg", "image/png"].includes(file.type)) {
    throw new Error("头像仅支持 JPG、PNG 文件");
  }
  if (!allowedMimeTypes.has(file.type)) {
    throw new Error("仅支持 PDF、JPG、PNG 文件");
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error("单个文件不能超过 10MB");
  }
}

export async function saveUploadedFile(file: File, folder: "avatars" | "visits" | "reports" | "insurance" | "vaccinations" | "medications") {
  assertAllowedFile(file, { imageOnly: folder === "avatars" });

  const bytes = Buffer.from(await file.arrayBuffer());
  const extension = path.extname(file.name).toLowerCase() || ".bin";
  const storedName = `${crypto.randomUUID()}${extension}`;
  const relativePath = path.join("uploads", folder, storedName);
  const absolutePath = path.join(process.cwd(), relativePath);

  await mkdir(path.dirname(absolutePath), { recursive: true });
  await writeFile(absolutePath, bytes);

  return {
    originalName: file.name,
    storedName,
    mimeType: file.type,
    sizeBytes: file.size,
    path: relativePath,
    fileType: getFileType(file.type)
  };
}
