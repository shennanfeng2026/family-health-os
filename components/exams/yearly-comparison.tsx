import type { PhysicalExam } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type YearStats = {
  year: number;
  count: number;
  avgBmi: number | null;
  avgWeight: number | null;
  avgGlucose: number | null;
};

function avg(values: Array<number | null>) {
  const valid = values.filter((value): value is number => value !== null);
  if (valid.length === 0) return null;
  return Number((valid.reduce((sum, value) => sum + value, 0) / valid.length).toFixed(1));
}

export function YearlyComparison({ exams }: { exams: PhysicalExam[] }) {
  const grouped = new Map<number, PhysicalExam[]>();
  for (const exam of exams) {
    const year = exam.examDate.getFullYear();
    grouped.set(year, [...(grouped.get(year) ?? []), exam]);
  }

  const rows: YearStats[] = Array.from(grouped.entries())
    .map(([year, items]) => ({
      year,
      count: items.length,
      avgBmi: avg(items.map((item) => item.bmi)),
      avgWeight: avg(items.map((item) => item.weightKg)),
      avgGlucose: avg(items.map((item) => item.fastingGlucose))
    }))
    .sort((a, b) => b.year - a.year);

  return (
    <Card>
      <CardHeader>
        <CardTitle>年度体检对比</CardTitle>
      </CardHeader>
      <CardContent>
        {rows.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无可对比数据。</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b">
                  <th className="py-3 pr-4">年份</th>
                  <th className="py-3 pr-4">记录数</th>
                  <th className="py-3 pr-4">平均 BMI</th>
                  <th className="py-3 pr-4">平均体重</th>
                  <th className="py-3 pr-4">平均血糖</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.year} className="border-b last:border-0">
                    <td className="py-3 pr-4 font-medium">{row.year}</td>
                    <td className="py-3 pr-4">{row.count}</td>
                    <td className="py-3 pr-4">{row.avgBmi ?? "-"}</td>
                    <td className="py-3 pr-4">{row.avgWeight ? `${row.avgWeight} kg` : "-"}</td>
                    <td className="py-3 pr-4">{row.avgGlucose ?? "-"}</td>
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
