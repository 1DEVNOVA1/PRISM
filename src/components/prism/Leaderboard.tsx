import { motion } from "motion/react";
import { Crown, Medal } from "lucide-react";
import { AnimatedNumber } from "./AnimatedNumber";
import { scoreTone } from "@/lib/prism-data";
import { cn } from "@/lib/utils";

const podiumOrder = [1, 0, 2];
const podiumHeights = ["h-20", "h-28", "h-16"];

export type LeaderboardEntry = {
  id: string;
  handle: string;
  initials: string;
  score: number;
  failure: string;
  userId?: string;
};

export function Leaderboard({
  entries,
  currentUserId,
}: {
  entries: LeaderboardEntry[];
  currentUserId?: string | null;
}) {
  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  if (!entries.length) {
    return (
      <p className="py-8 text-center text-xs text-muted-foreground">
        No runs scored yet. Be the first to break the model.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 items-end gap-3">
        {podiumOrder.map((idx, slot) => {
          const entry = top3[idx];
          if (!entry) return <div key={`empty-${slot}`} />;
          const tone = scoreTone(entry.score);
          return (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: slot * 0.1, type: "spring", stiffness: 160, damping: 20 }}
              className="flex flex-col items-center"
            >
              <div className="relative">
                <div
                  className="grid size-12 place-items-center rounded-2xl border border-border bg-card font-display text-sm font-extrabold shadow-sm"
                  style={{ color: tone.color }}
                >
                  {entry.initials}
                </div>
                {idx === 0 ? (
                  <Crown className="absolute -right-2 -top-2 size-5 text-warning" strokeWidth={2.4} />
                ) : (
                  <Medal className="absolute -right-2 -top-2 size-4 text-muted-foreground" />
                )}
              </div>
              <p className="mt-2 max-w-full truncate text-xs font-semibold">{entry.handle}</p>
              <p className="font-display text-lg font-extrabold">
                <AnimatedNumber value={entry.score} />
              </p>
              <motion.div
                initial={{ scaleY: 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 + slot * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className={cn(
                  "mt-2 w-full origin-bottom rounded-t-xl border border-b-0 border-border",
                  podiumHeights[slot],
                )}
                style={{
                  background:
                    "linear-gradient(180deg, color-mix(in oklab, var(--primary) 14%, white), white)",
                }}
              />
            </motion.div>
          );
        })}
      </div>

      <ul className="space-y-2">
        {rest.map((entry, i) => {
          const tone = scoreTone(entry.score);
          const isYou = !!currentUserId && entry.userId === currentUserId;
          return (
            <motion.li
              key={entry.id}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -2 }}
              className={cn(
                "flex items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors",
                isYou
                  ? "border-primary/40 bg-accent"
                  : "border-border bg-card hover:border-primary/25",
              )}
            >
              <span className="w-6 shrink-0 text-center font-mono text-xs text-muted-foreground">
                {i + 4}
              </span>
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-secondary text-[11px] font-bold">
                {entry.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {entry.handle}
                  {isYou && (
                    <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                      you
                    </span>
                  )}
                </p>
                <p className="truncate text-xs text-muted-foreground">{entry.failure}</p>
              </div>
              <span
                className="shrink-0 font-display text-sm font-extrabold"
                style={{ color: tone.color }}
              >
                <AnimatedNumber value={entry.score} />
              </span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}