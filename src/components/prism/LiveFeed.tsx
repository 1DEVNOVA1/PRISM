import { motion } from "motion/react";
import { timeAgo } from "@/lib/prism-data";

const tagStyle: Record<string, string> = {
  HIGH: "bg-destructive/10 text-destructive",
  MED: "bg-warning/15 text-[color:var(--warning-foreground)]",
  LOW: "bg-success/12 text-[color:var(--success)]",
  RUN: "bg-accent text-accent-foreground",
};

export type FeedEvent = {
  id: string;
  prompt: string;
  score: number;
  failure: string;
  createdAt: string;
  handle?: string;
};

function tagFor(score: number) {
  if (score >= 80) return "HIGH";
  if (score >= 60) return "MED";
  return "LOW";
}

export function LiveFeed({ events }: { events: FeedEvent[] }) {
  if (!events.length) {
    return (
      <p className="py-10 text-center text-xs text-muted-foreground">
        The feed fills up as runs complete.
      </p>
    );
  }
  const loop = [...events, ...events];

  return (
    <div className="relative h-[260px] overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_12%,black_88%,transparent)]">
      <motion.ul
        className="space-y-2"
        animate={{ y: ["0%", "-50%"] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
      >
        {loop.map((e, i) => (
          <li
            key={`${e.id}-${i}`}
            className="flex items-start gap-3 rounded-2xl border border-border bg-card px-3 py-2.5"
          >
            <span
              className={`shrink-0 rounded-lg px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider ${tagStyle[tagFor(e.score)]}`}
            >
              {tagFor(e.score)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium">
                {e.failure} · {e.prompt}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                {e.handle ? `@${e.handle} · ` : ""}
                {timeAgo(e.createdAt)} · score {e.score}
              </p>
            </div>
          </li>
        ))}
      </motion.ul>
    </div>
  );
}