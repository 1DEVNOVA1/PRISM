import { motion } from "motion/react";
import { AnimatedNumber } from "./AnimatedNumber";
import { scoreTone } from "@/lib/prism-data";

export function ThreatScore({ score, failure }: { score: number; failure: string }) {
  const tone = scoreTone(score);
  const r = 62;
  const c = 2 * Math.PI * r;

  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="relative size-[156px] shrink-0">
        <svg viewBox="0 0 156 156" className="size-full -rotate-90">
          <circle cx="78" cy="78" r={r} fill="none" stroke="var(--muted)" strokeWidth="10" />
          <motion.circle
            cx="78"
            cy="78"
            r={r}
            fill="none"
            stroke={tone.color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={c}
            initial={{ strokeDashoffset: c }}
            animate={{ strokeDashoffset: c - (c * score) / 100 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="font-display text-4xl font-extrabold leading-none">
              <AnimatedNumber value={score} />
            </p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              threat
            </p>
          </div>
        </div>
      </div>

      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            severity
          </p>
          <p className="font-display text-xl font-bold" style={{ color: tone.color }}>
            {tone.label}
          </p>
        </div>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            failure type
          </p>
          <p className="font-display text-base font-bold">{failure}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["18 variants", "3 TES layers", "blind-judged"].map((t) => (
            <span
              key={t}
              className="rounded-full border border-border bg-secondary px-2.5 py-1 text-[11px] font-medium text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}