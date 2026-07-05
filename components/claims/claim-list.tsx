import type { FileAsset, InsuranceClaim } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/shared/utils";

export function ClaimList({ claims }: { claims: Array<InsuranceClaim & { files: FileAsset[] }> }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>理赔档案</CardTitle>
      </CardHeader>
      <CardContent>
        {claims.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无理赔记录。</p>
        ) : (
          <div className="space-y-4">
            {claims.map((claim) => (
              <article key={claim.id} className="rounded-md border p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>{formatDate(claim.incidentDate)}</Badge>
                  <span className="font-medium">{claim.claimantName}</span>
                  {claim.insuranceCompany ? <span className="text-sm text-muted-foreground">{claim.insuranceCompany}</span> : null}
                </div>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div>产品：{claim.insuranceProduct || "未填写"}</div>
                  <div>资料：{claim.files.length} 个文件</div>
                  <div>申请金额：{claim.requestedAmount ? `¥${claim.requestedAmount}` : "未填写"}</div>
                  <div>实赔金额：{claim.paidAmount ? `¥${claim.paidAmount}` : "未填写"}</div>
                </dl>
                {claim.notes ? <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">{claim.notes}</p> : null}
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
