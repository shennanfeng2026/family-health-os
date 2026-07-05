import type { PhysicalExam } from "@prisma/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/shared/utils";

type ExamTrendChartProps = {
  exams: PhysicalExam[];
  metric: "bmi" | "weightKg" | "fastingGlucose";
  title: string;
  unit: string;
};

export function ExamTrendChart({ exams, metric, title, unit }: ExamTrendChartProps) {
  const data = exams
    .filter((exam) => exam[metric] !== null)
    .slice()
    .reverse()
    .map((exam) => ({
      date: formatDate(exam.examDate),
      value: Number(exam[metric])
    }));

  const width = 520;
  const height = 180;
  const padding = 28;
  const values = data.map((item) => item.value);
  const min = values.length ? Math.min(...values) : 0;
  const max = values.length ? Math.max(...values) : 1;
  const range = max - min || 1;

  const points = data.map((item, index) => {
    const x = data.length === 1 ? width / 2 : padding + (index * (width - padding * 2)) / (data.length - 1);
    const y = height - padding - ((item.value - min) / range) * (height - padding * 2);
    return { ...item, x, y };
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {points.length === 0 ? (
          <p className="text-sm text-muted-foreground">暂无可绘制数据。</p>
        ) : (
          <div className="overflow-x-auto">
            <svg viewBox={`0 0 ${width} ${height}`} className="h-48 min-w-[520px]">
              <line x1={padding} x2={width - padding} y1={height - padding} y2={height - padding} stroke="hsl(var(--border))" />
              <polyline
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="3"
                points={points.map((point) => `${point.x},${point.y}`).join(" ")}
              />
              {points.map((point) => (
                <g key={`${point.date}-${point.value}`}>
                  <circle cx={point.x} cy={point.y} r="4" fill="hsl(var(--accent))" />
                  <text x={point.x} y={point.y - 10} textAnchor="middle" className="fill-foreground text-[10px]">
                    {point.value} {unit}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
