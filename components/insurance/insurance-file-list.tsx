import type { FileAsset } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fileTypeLabels } from "@/lib/shared/labels";

export function InsuranceFileList({ files }: { files: FileAsset[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>保单文件</CardTitle>
      </CardHeader>
      <CardContent>
        {files.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无文件。</p>
        ) : (
          <div className="space-y-3">
            {files.map((file) => (
              <a key={file.id} href={`/api/files/${file.id}`} target="_blank" className="block rounded-md border p-3 hover:border-primary">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{fileTypeLabels[file.fileType]}</Badge>
                  <span className="text-sm font-medium">{file.originalName}</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
