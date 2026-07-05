import { DatabaseBackup, FileDown, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";

const exportItems = [
  {
    title: "数据库备份",
    description: "导出 JSON 备份，包含成员、档案、体检、报告、提醒和文件索引。",
    href: "/api/backup",
    icon: DatabaseBackup
  },
  {
    title: "Excel 导出",
    description: "导出 Excel 可打开的 .xls 工作簿，用于整理、筛选或给医生查看。",
    href: "/api/export/excel",
    icon: FileDown
  },
  {
    title: "PDF 摘要",
    description: "导出家庭成员健康摘要 PDF，适合打印或归档。",
    href: "/api/export/pdf",
    icon: FileText
  }
];

export default function ExportPage() {
  return (
    <>
      <PageHeader title="备份与导出" description="把本机健康数据导出为备份、Excel 或 PDF。" />
      <div className="grid gap-4 md:grid-cols-3">
        {exportItems.map((item) => (
          <Card key={item.href}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <item.icon className="h-4 w-4 text-primary" />
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">{item.description}</p>
              <Button asChild>
                <a href={item.href}>下载</a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
