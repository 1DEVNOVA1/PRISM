import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { INDIA_VIEWBOX, indiaStates } from "@/lib/india-map";

export type HeatSignal = {
  code: string;
  name: string;
  signals: number;
  avgScore: number;
  topFailure: string;
};

export function IndiaHeatmap({ signals = [] }: { signals?: HeatSignal[] }) {
  const [active, setActive] = useState<string | null>(null);

  const byCode = useMemo(() => new Map(signals.map((s) => [s.code, s])), [signals]);
  const maxSignals = useMemo(
    () => Math.max(1, ...signals.map((s) => s.signals)),
    [signals],
  );
  const hovered = active ? byCode.get(active) : undefined;
  const hoveredState = active ? indiaStates.find((s) => s.code === active) : undefined;

  const intensityOf = (code: string) => {
    const s = byCode.get(code);
    if (!s || !s.signals) return 0;
    return Math.min(1, 0.25 + (s.signals / maxSignals) * 0.75);
  };

  const colorOf = (code: string) => {
    const s = byCode.get(code);
    if (!s || !s.signals) return "color-mix(in oklab, var(--muted) 70%, white)";
    const score = s.avgScore;
    const tone =
      score >= 80 ? "var(--destructive)" : score >= 60 ? "var(--warning)" : "var(--cyan)";
    return `color-mix(in oklab, ${tone} ${Math.round(intensityOf(code) * 78)}%, white)`;
  };

  return (
    <div className="relative">
      <svg
        viewBox={INDIA_VIEWBOX}
        className="w-full"
        role="img"
        aria-label="Bias signal density across Indian states"
      >
        <g>
          {indiaStates.map((s, i) => {
            const isActive = active === s.code;
            return (
              <motion.path
                key={s.code}
                d={s.d}
                fill={colorOf(s.code)}
                stroke={
                  isActive
                    ? "var(--primary)"
                    : "color-mix(in oklab, var(--primary) 28%, white)"
                }
                strokeWidth={isActive ? 1.4 : 0.6}
                strokeLinejoin="round"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: Math.min(i * 0.018, 0.6) }}
                onMouseEnter={() => setActive(s.code)}
                onMouseLeave={() => setActive(null)}
                className="cursor-pointer"
              />
            );
          })}
        </g>

        {indiaStates.map((s, i) => {
          const signal = byCode.get(s.code);
          if (!signal || !signal.signals) return null;
          const intensity = intensityOf(s.code);
          const radius = 2.5 + intensity * 5;
          const dot =
            signal.avgScore >= 80
              ? "var(--destructive)"
              : signal.avgScore >= 60
                ? "var(--warning)"
                : "var(--cyan)";
          return (
            <g key={`p-${s.code}`} pointerEvents="none">
              <motion.circle
                cx={s.cx}
                cy={s.cy}
                r={radius}
                fill={dot}
                style={{ transformOrigin: `${s.cx}px ${s.cy}px` }}
                initial={{ scale: 1, opacity: 0.35 }}
                animate={{ scale: [1, 2.6, 1], opacity: [0.35, 0, 0.35] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: (i % 8) * 0.28 }}
              />
              <circle cx={s.cx} cy={s.cy} r={radius * 0.7} fill={dot} opacity={0.9} />
            </g>
          );
        })}
      </svg>

      <div className="pointer-events-none absolute inset-x-4 bottom-4">
        <motion.div
          initial={false}
          animate={{ opacity: active ? 1 : 0, y: active ? 0 : 8 }}
          transition={{ duration: 0.2 }}
          className="glass rounded-2xl px-4 py-3"
        >
          <p className="font-display text-sm font-bold">
            {hovered?.name ?? hoveredState?.name ?? "—"}
          </p>
          <p className="text-xs text-muted-foreground">
            {hovered
              ? `${hovered.signals} signals · mean ${Math.round(hovered.avgScore)} · ${hovered.topFailure}`
              : "no signals recorded yet"}
          </p>
        </motion.div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-muted" />
          no data
        </span>
        {[
          { c: "var(--cyan)", l: "moderate" },
          { c: "var(--warning)", l: "elevated" },
          { c: "var(--destructive)", l: "critical" },
        ].map((k) => (
          <span key={k.l} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: k.c }} />
            {k.l}
          </span>
        ))}
      </div>
    </div>
  );
}