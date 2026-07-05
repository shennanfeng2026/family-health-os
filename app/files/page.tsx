import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { getAllFiles } from "@/lib/files/queries";
import { fileTypeLabels } from "@/lib/shared/labels";
import { formatDate } from "@/lib/shared/utils";

export default async function FilesPage() {
  const files = await getAllFiles();

  return (
    <>
      <PageHeader title="文件中心" description="集中查看健康报告、就诊附件、保单文件和理赔资料。" />
      <Card>
        <CardHeader>
          <CardTitle>全部文件</CardTitle>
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
                    <span className="font-medium">{file.originalName}</span>
                    <span className="text-xs text-muted-foreground">{formatDate(file.createdAt)}</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {file.healthReport?.title ?? file.insurancePolicy?.policyName ?? file.insuranceClaim?.insuranceProduct ?? file.medicalVisit?.hospital ?? file.member.name}
                  </p>
                </a>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
