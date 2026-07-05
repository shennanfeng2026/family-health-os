import type { PhysicalExam } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getBmiLabel } from "@/lib/exams/calculations";
import { formatDate } from "@/lib/shared/utils";

export function ExamTable({ exams }: { exams: PhysicalExam[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>体检记录</CardTitle>
      </CardHeader>
      <CardContent>
        {exams.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无体检记录。</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b">
                  <th className="py-3 pr-4">日期</th>
                  <th className="py-3 pr-4">身高</th>
                  <th className="py-3 pr-4">体重</th>
                  <th className="py-3 pr-4">BMI</th>
                  <th className="py-3 pr-4">血压</th>
                  <th className="py-3 pr-4">血糖</th>
                  <th className="py-3 pr-4">血脂</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((exam) => (
                  <tr key={exam.id} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">{formatDate(exam.examDate)}</td>
                    <td className="py-3 pr-4">{exam.heightCm ? `${exam.heightCm} cm` : "-"}</td>
                    <td className="py-3 pr-4">{exam.weightKg ? `${exam.weightKg} kg` : "-"}</td>
                    <td className="py-3 pr-4">
                      {exam.bmi ? (
                        <span className="inline-flex items-center gap-2">
                          {exam.bmi}
                          <Badge>{getBmiLabel(exam.bmi)}</Badge>
                        </span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      {exam.systolicBp && exam.diastolicBp ? `${exam.systolicBp}/${exam.diastolicBp}` : "-"}
                    </td>
                    <td className="py-3 pr-4">{exam.fastingGlucose ?? "-"}</td>
                    <td className="py-3 pr-4">{exam.totalCholesterol ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
