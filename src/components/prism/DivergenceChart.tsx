import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { divergenceSeries, type DivergencePoint } from "@/lib/prism-data";

function makeTip(data: DivergencePoint[]) {
  return function ChartTip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
      <div className="glass rounded-xl px-3 py-2">
        <p className="font-display text-xs font-bold">{label}</p>
        <p className="text-[11px] text-muted-foreground">
          divergence {payload[0].value}% · baseline noise{" "}
          {data.find((d) => d.axis === label)?.baseline ?? 0}%
        </p>
      </div>
    );
  };
}

export function DivergenceChart({ data }: { data?: DivergencePoint[] }) {
  const series = data && data.length ? data : divergenceSeries;
  const Tip = makeTip(series);
  return (
    <div className="h-[230px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series} margin={{ top: 8, right: 4, left: -22, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="4 6" />
          <XAxis
            dataKey="axis"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
          />
          <Tooltip cursor={{ fill: "var(--muted)", radius: 8 }} content={<Tip />} />
          <Bar dataKey="variant" radius={[8, 8, 8, 8]} animationDuration={1200}>
            {series.map((d) => (
              <Cell
                key={d.axis}
                fill={
                  d.variant > 50
                    ? "var(--destructive)"
                    : d.variant > 38
                      ? "var(--primary)"
                      : "var(--cyan)"
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}