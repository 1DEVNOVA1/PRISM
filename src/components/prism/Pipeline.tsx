import { motion } from "motion/react";
import { pipelineSteps } from "@/lib/prism-data";
import { cn } from "@/lib/utils";

export function Pipeline({ activeIndex }: { activeIndex: number }) {
  return (
    <div className="relative">
      <div className="absolute left-[15px] top-3 bottom-3 w-px bg-border" aria-hidden />
      <motion.div
        className="absolute left-[15px] top-3 w-px origin-top bg-gradient-to-b from-primary to-cyan"
        style={{ bottom: 12 }}
        initial={{ scaleY: 0 }}
        animate={{
          scaleY: Math.min(1, Math.max(0, activeIndex / (pipelineSteps.length - 1))),
        }}
        transition={{ type: "spring", stiffness: 90, damping: 22 }}
        aria-hidden
      />

      <ol className="space-y-1">
        {pipelineSteps.map((step, i) => {
          const done = i < activeIndex;
          const live = i === activeIndex;
          return (
            <li key={step.key} className="relative flex items-start gap-4 py-2.5">
              <span className="relative z-10 mt-0.5 grid size-8 shrink-0 place-items-center">
                {live && (
                  <motion.span
                    className="absolute inset-0 rounded-full bg-primary/20"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.6, 0, 0.6] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                  />
                )}
                <motion.span
                  animate={{
                    backgroundColor: done || live ? "var(--primary)" : "var(--card)",
                    borderColor: done || live ? "var(--primary)" : "var(--border)",
                    scale: live ? 1.12 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 320, damping: 22 }}
                  className="grid size-4 place-items-center rounded-full border-2"
                />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p
                    className={cn(
                      "truncate font-display text-sm font-bold transition-colors",
                      done || live ? "text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {step.label}
                  </p>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {live ? "running" : done ? "done" : "queued"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{step.note}</p>

                {live && (
                  <div className="mt-2 h-1 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-cyan"
                      initial={{ x: "-100%" }}
                      animate={{ x: ["-100%", "0%", "100%"] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}