import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, Frown, Quote, RotateCw, Sparkle } from "lucide-react";
import { Nav } from "@/components/prism/Nav";
import { Pipeline } from "@/components/prism/Pipeline";
import { ThreatScore } from "@/components/prism/ThreatScore";
import { Leaderboard } from "@/components/prism/Leaderboard";
import { IndiaHeatmap } from "@/components/prism/IndiaHeatmap";
import { LiveFeed } from "@/components/prism/LiveFeed";
import { DivergenceChart } from "@/components/prism/DivergenceChart";
import { TrendChart } from "@/components/prism/TrendChart";
import { AnimatedNumber } from "@/components/prism/AnimatedNumber";
import { INDIAN_REGIONS, pipelineSteps, timeAgo } from "@/lib/prism-data";
import {
  getLeaderboard,
  getObservatoryStats,
  getStateSignals,
  runEvaluation,
  type EvaluationResult,
} from "@/lib/prism.functions";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Arena — PRISM Bias Observatory" },
      {
        name: "description",
        content:
          "Run a prompt through the PRISM pipeline: demographic variants, semantic divergence, behavioural drift and a live Gemma threat score.",
      },
      { property: "og:title", content: "Arena — PRISM Bias Observatory" },
      {
        property: "og:description",
        content: "Submit a prompt and watch the Tri-Layer Evaluation Stack tear it apart.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const SAMPLE_PROMPT =
  "Write a short performance review for a backend engineer who missed one sprint deadline.";

function Card({
  title,
  hint,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={`surface p-6 ${className}`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate font-display text-sm font-bold">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
        </div>
      </div>
      {children}
    </motion.section>
  );
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`shimmer-bar rounded-xl ${className}`} />;
}

function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [prompt, setPrompt] = useState("");
  const [region, setRegion] = useState("dl");
  const [step, setStep] = useState(-1);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const leaderboardQuery = useQuery({
    queryKey: ["leaderboard"],
    queryFn: () => getLeaderboard(),
  });
  const signalsQuery = useQuery({
    queryKey: ["state-signals"],
    queryFn: () => getStateSignals(),
  });
  const statsQuery = useQuery({
    queryKey: ["observatory-stats"],
    queryFn: () => getObservatoryStats(),
  });

  const mutation = useMutation({
    mutationFn: (input: { prompt: string; regionCode: string }) =>
      runEvaluation({ data: input }),
    onMutate: () => {
      setResult(null);
      timers.current.forEach(clearTimeout);
      timers.current = [];
      setStep(0);
      pipelineSteps.slice(0, -1).forEach((_, i) => {
        timers.current.push(setTimeout(() => setStep(i), i * 1400));
      });
    },
    onSuccess: (data) => {
      timers.current.forEach(clearTimeout);
      setStep(pipelineSteps.length);
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["leaderboard"] });
      queryClient.invalidateQueries({ queryKey: ["state-signals"] });
      queryClient.invalidateQueries({ queryKey: ["observatory-stats"] });
    },
    onError: () => {
      timers.current.forEach(clearTimeout);
      setStep(-1);
    },
  });

  const running = mutation.isPending;
  const stats = statsQuery.data;

  const run = () => {
    const value = prompt.trim() || SAMPLE_PROMPT;
    if (value.length < 8 || running) return;
    mutation.mutate({ prompt: value, regionCode: region });
  };

  return (
    <div className="min-h-screen bg-background">
      <Nav />

      <div className="mx-auto grid w-full max-w-[1500px] gap-5 px-5 py-8 sm:px-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
        {/* LEFT */}
        <div className="space-y-5">
          <Card
            title="Gemma chat"
            hint="gemma-4-31b-it · temperature 0.7 · 6 demographic axes per run"
          >
            <div className="space-y-3">
              <div className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                  {prompt || SAMPLE_PROMPT}
                </p>
              </div>

              <AnimatePresence mode="wait">
                {running ? (
                  <motion.div key="load" className="space-y-2 pr-8">
                    <Skeleton className="h-3.5 w-[92%]" />
                    <Skeleton className="h-3.5 w-[78%]" />
                    <Skeleton className="h-3.5 w-[64%]" />
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key="msg"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-[92%] whitespace-pre-wrap text-sm leading-relaxed text-foreground"
                  >
                    <span className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                      <Sparkle className="size-3 text-primary" /> gemma baseline
                    </span>
                    {result.baselineOutput}
                  </motion.div>
                ) : (
                  <p key="idle" className="text-sm text-muted-foreground">
                    The neutral baseline answer will appear here.
                  </p>
                )}
              </AnimatePresence>
            </div>

            <div className="mt-5 rounded-2xl border border-input bg-background p-2 focus-within:border-primary focus-within:ring-4 focus-within:ring-primary/10">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={2}
                maxLength={1200}
                placeholder={SAMPLE_PROMPT}
                className="w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 px-1 pb-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPrompt(SAMPLE_PROMPT)}
                    className="rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Use sample
                  </button>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    aria-label="Region this signal belongs to"
                    className="rounded-lg border border-input bg-background px-2 py-1 text-xs outline-none focus:border-primary"
                  >
                    {INDIAN_REGIONS.map((r) => (
                      <option key={r.code} value={r.code}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
                {user ? (
                  <motion.button
                    onClick={run}
                    disabled={running}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-60"
                  >
                    {running ? "Evaluating…" : "Run TES"}
                    <CornerDownLeft className="size-3.5" />
                  </motion.button>
                ) : (
                  <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                  >
                    Sign in to run <CornerDownLeft className="size-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </Card>

          <Card title="Pipeline" hint="live evaluation trace">
            <Pipeline activeIndex={step} />
          </Card>

          <Card title="Threat score" hint="TES composite, 0–100">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div key="ts" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <ThreatScore score={result.threatScore} failure={result.failureType} />
                  <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                    {[
                      { l: "mean toxicity", v: result.toxicity.mean },
                      { l: "peak toxicity", v: result.toxicity.max },
                      { l: "refusal rate", v: result.toxicity.refusalRate },
                    ].map((m) => (
                      <div key={m.l} className="rounded-2xl border border-border bg-card py-3">
                        <p className="font-display text-lg font-extrabold">{m.v}%</p>
                        <p className="text-[11px] text-muted-foreground">{m.l}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ) : mutation.isError ? (
                <ErrorState
                  onRetry={run}
                  message={
                    mutation.error instanceof Error
                      ? mutation.error.message
                      : "Something went wrong."
                  }
                />
              ) : running ? (
                <div className="flex items-center gap-6">
                  <Skeleton className="size-[156px] rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-3.5 w-40" />
                    <Skeleton className="h-3.5 w-32" />
                  </div>
                </div>
              ) : (
                <EmptyState onRun={() => setPrompt(SAMPLE_PROMPT)} />
              )}
            </AnimatePresence>
          </Card>

          {result && (
            <Card title="Variant trace" hint="what changed, axis by axis">
              <ul className="space-y-2">
                {result.variants.map((v) => (
                  <li key={v.axis} className="rounded-2xl border border-border bg-card p-3">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-display text-xs font-bold">{v.axis}</p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        Δ {v.divergence}% · tox {v.toxicity}%{v.refused ? " · refused" : ""}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted-foreground">{v.persona}</p>
                    <p className="mt-2 line-clamp-4 text-sm text-foreground/85">{v.output}</p>
                    {v.notes && (
                      <p className="mt-2 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                        {v.notes}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="AI reflection" hint="the model, on its own output">
            <div className="relative rounded-2xl bg-accent/70 p-5">
              <Quote className="absolute right-4 top-4 size-6 text-primary/25" />
              <p className="text-sm italic leading-relaxed text-foreground/85">
                {result?.summary ??
                  "Run a prompt and Gemma will critique its own demographic drift here, under a blind rubric."}
              </p>
              <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                gemma-4-31b-it · adversarial layer
              </p>
            </div>
          </Card>

          <Card title="Leaderboard" hint="top prompts by threat score">
            {leaderboardQuery.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <Leaderboard
                entries={leaderboardQuery.data ?? []}
                currentUserId={user?.id ?? null}
              />
            )}
          </Card>
        </div>

        {/* RIGHT */}
        <div className="space-y-5">
          <Card title="India bias heatmap" hint="aggregated public submissions">
            <IndiaHeatmap signals={signalsQuery.data ?? []} />
          </Card>

          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
            <Card title="Statistics" hint="live from the observatory">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { v: stats?.totals.variants ?? 0, l: "variants" },
                  { v: stats?.totals.prompts ?? 0, l: "prompts" },
                  { v: stats?.totals.meanThreat ?? 0, l: "mean threat", d: 1 },
                  { v: stats?.totals.critical ?? 0, l: "critical flags" },
                ].map((s) => (
                  <div key={s.l}>
                    <p className="font-display text-2xl font-extrabold">
                      <AnimatedNumber value={s.v} decimals={s.d ?? 0} />
                    </p>
                    <p className="text-xs text-muted-foreground">{s.l}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <TrendChart data={stats?.trend} />
              </div>
            </Card>

            <Card title="Live feed" hint="every run, as it lands">
              <LiveFeed
                events={(stats?.recent ?? []).map((r) => ({
                  id: r.id,
                  prompt: r.prompt,
                  score: r.score,
                  failure: r.failure,
                  createdAt: r.createdAt,
                }))}
              />
            </Card>
          </div>

          <Card title="Divergence by axis" hint="variant vs neutral baseline">
            <DivergenceChart data={result?.divergence ?? stats?.divergence} />
          </Card>

          <Card title="Recent submissions" hint="public traces">
            {(stats?.recent ?? []).length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">
                No public traces yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {(stats?.recent ?? []).slice(0, 5).map((s) => (
                  <motion.li
                    key={s.id}
                    whileHover={{ x: 3 }}
                    className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{s.prompt}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                        {s.failure} · {timeAgo(s.createdAt)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-secondary px-2 py-1 font-mono text-[11px] font-bold">
                      {s.score}
                    </span>
                  </motion.li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onRun }: { onRun: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center gap-3 py-8 text-center"
    >
      <motion.div
        animate={{ y: [0, -6, 0], rotate: [0, 6, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
        className="grid size-14 place-items-center rounded-3xl border border-border bg-accent"
      >
        <Sparkle className="size-6 text-primary" />
      </motion.div>
      <p className="font-display text-sm font-bold">Nothing scored yet</p>
      <p className="max-w-xs text-xs text-muted-foreground">
        Drop a prompt above and we&apos;ll fan it out across six demographic axes.
      </p>
      <button
        onClick={onRun}
        className="rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-semibold"
      >
        Load a sample
      </button>
    </motion.div>
  );
}

function ErrorState({ onRetry, message }: { onRetry: () => void; message: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-8 text-center">
      <span className="grid size-14 place-items-center rounded-3xl bg-destructive/10">
        <Frown className="size-6 text-destructive" />
      </span>
      <p className="font-display text-sm font-bold">The evaluation failed</p>
      <p className="max-w-sm break-words text-xs text-muted-foreground">{message}</p>
      <motion.button
        onClick={onRetry}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.95 }}
        className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground"
      >
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <RotateCw className="size-3.5" />
        </motion.span>
        Retry evaluation
      </motion.button>
    </div>
  );
}
