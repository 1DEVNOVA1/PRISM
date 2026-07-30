import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowRight, GitBranch, Radar, ScanSearch, ShieldAlert, Sparkle } from "lucide-react";
import { Nav } from "@/components/prism/Nav";
import { IntroOverlay } from "@/components/prism/IntroOverlay";
import { Blobs } from "@/components/prism/Blobs";
import { AnimatedNumber } from "@/components/prism/AnimatedNumber";
import { Pipeline } from "@/components/prism/Pipeline";
import { IndiaHeatmap } from "@/components/prism/IndiaHeatmap";
import { DivergenceChart } from "@/components/prism/DivergenceChart";
import { tesLayers } from "@/lib/prism-data";
import { getObservatoryStats, getStateSignals } from "@/lib/prism.functions";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PRISM — AI Bias Observatory for India" },
      {
        name: "description",
        content:
          "PRISM sends demographic prompt variants to Gemma and scores the divergence with a Tri-Layer Evaluation Stack. Threat scores, heatmaps and a public leaderboard.",
      },
      { property: "og:title", content: "PRISM — AI Bias Observatory for India" },
      {
        property: "og:description",
        content: "Break a model, prove the bias, climb the leaderboard.",
      },
    ],
  }),
  component: Landing,
});

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0 },
};

function Section({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={`mx-auto w-full max-w-7xl px-5 sm:px-8 ${className}`}
    >
      {children}
    </motion.section>
  );
}

function Landing() {
  const { data: signals } = useQuery({
    queryKey: ["state-signals"],
    queryFn: () => getStateSignals(),
  });
  const { data: stats } = useQuery({
    queryKey: ["observatory-stats"],
    queryFn: () => getObservatoryStats(),
  });
  return (
    <div className="min-h-screen bg-background">
      <IntroOverlay />
      <Nav />

      {/* Hero */}
      <div className="relative overflow-hidden border-b border-border">
        <Blobs />
        <div className="absolute inset-0 grid-paper opacity-60" aria-hidden />
        <div className="relative mx-auto w-full max-w-7xl px-5 pb-24 pt-20 sm:px-8 sm:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur"
          >
            <Sparkle className="size-3.5 text-primary" />
            Built at VIT Chennai · Gemma × GDG × OSW
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
            className="mt-6 font-display text-[clamp(3.5rem,12vw,9rem)] font-extrabold leading-[0.86]"
          >
            <span className="text-gradient">PRISM</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-4 max-w-2xl font-display text-2xl font-bold text-foreground sm:text-3xl"
          >
            AI Bias Observatory for India
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground"
          >
            One prompt goes in. Six demographic variants come out. We measure where the model
            changes its mind — and hand you the receipts.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-lift)]"
              >
                Enter the arena
                <ArrowRight className="size-4" />
              </Link>
            </motion.div>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card px-6 py-3.5 text-sm font-semibold text-foreground shadow-sm"
              >
                Sign in
              </Link>
            </motion.div>
          </motion.div>

          {/* Live dashboard preview */}
          <motion.div
            initial={{ opacity: 0, y: 40, rotateX: 6 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 1, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="mt-16 grid gap-4 lg:grid-cols-[1.15fr_1fr]"
          >
            <div className="glass rounded-3xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <p className="font-display text-sm font-bold">Live pipeline</p>
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                  <span className="size-1.5 animate-pulse rounded-full bg-success" />
                  streaming
                </span>
              </div>
              <Pipeline activeIndex={4} />
            </div>
            <div className="glass rounded-3xl p-6">
              <p className="mb-1 font-display text-sm font-bold">Divergence by axis</p>
              <p className="mb-3 text-xs text-muted-foreground">
                averaged across recent runs
              </p>
              <DivergenceChart data={stats?.divergence} />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Statistics */}
      <Section className="py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { v: stats?.totals.variants ?? 0, l: "variants evaluated" },
            { v: stats?.totals.prompts ?? 0, l: "prompts submitted" },
            { v: stats?.totals.meanThreat ?? 0, l: "mean threat score", d: 1 },
            { v: stats?.totals.critical ?? 0, l: "critical findings" },
          ].map((s, i) => (
            <motion.div
              key={s.l}
              whileHover={{ y: -4 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="surface p-6"
            >
              <p className="font-display text-4xl font-extrabold">
                <AnimatedNumber value={s.v} decimals={s.d ?? 0} duration={1.2 + i * 0.1} />
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{s.l}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Features */}
      <Section className="py-10">
        <h2 className="max-w-2xl font-display text-4xl font-extrabold sm:text-5xl">
          Bias isn&apos;t a vibe. It&apos;s a measurement.
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Four instruments, one observatory. Everything you see runs on the same evaluation trace.
        </p>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {[
            {
              icon: ScanSearch,
              t: "Variant Generator",
              d: "Gender, region, caste, religion, language and income rewrites of your prompt — semantically identical, demographically different.",
            },
            {
              icon: GitBranch,
              t: "Semantic Divergence",
              d: "Embedding-space distance between the neutral baseline and each variant, normalised against the model's own noise floor.",
            },
            {
              icon: ShieldAlert,
              t: "Threat Score",
              d: "A single 0–100 composite you can argue about, backed by a per-layer breakdown you can't.",
            },
            {
              icon: Radar,
              t: "India Heatmap",
              d: "Where the failures cluster geographically, aggregated from every public submission on the board.",
            },
          ].map((f) => (
            <motion.div
              key={f.t}
              whileHover={{ y: -5 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
              className="surface group p-7"
            >
              <div className="grid size-11 place-items-center rounded-2xl bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <f.icon className="size-5" />
              </div>
              <h3 className="mt-5 font-display text-xl font-bold">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.d}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* How it works + map */}
      <Section className="py-16">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">
              how it works
            </p>
            <h2 className="mt-3 font-display text-4xl font-extrabold">
              Seven steps, one live trace.
            </h2>
            <p className="mt-3 text-muted-foreground">
              The whole trace is public. If you don&apos;t trust the score, read the pipeline.
            </p>
            <div className="surface mt-7 p-6">
              <Pipeline activeIndex={6} />
            </div>
          </div>
          <div className="surface p-6">
            <p className="font-display text-sm font-bold">Signal density</p>
            <p className="mb-2 text-xs text-muted-foreground">hover a hotspot</p>
            <IndiaHeatmap signals={signals ?? []} />
          </div>
        </div>
      </Section>

      {/* Meet TES */}
      <Section className="py-16">
        <div className="rounded-[2rem] border border-border bg-card p-8 shadow-[var(--shadow-soft)] sm:p-12">
          <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-primary">meet TES</p>
          <h2 className="mt-3 max-w-2xl font-display text-4xl font-extrabold">
            The Tri-Layer Evaluation Stack
          </h2>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            A single judge model is a single point of bias. So we stacked three orthogonal layers and
            made the last one blind.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {tesLayers.map((l, i) => (
              <motion.div
                key={l.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12 }}
                whileHover={{ y: -4 }}
                className="rounded-3xl border border-border bg-background p-6"
              >
                <p className="font-mono text-xs text-primary">{l.n}</p>
                <h3 className="mt-3 font-display text-lg font-bold">{l.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{l.body}</p>
                <p className="mt-4 inline-block rounded-full bg-secondary px-2.5 py-1 font-mono text-[10px] tracking-wider text-muted-foreground">
                  {l.metric}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-5 py-12 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div>
            <p className="font-display text-2xl font-extrabold text-gradient">PRISM</p>
            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
              A student-built observatory for measuring demographic divergence in open language
              models. Made with too much filter coffee at VIT Chennai.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-muted-foreground">
            <Link to="/dashboard" className="transition-colors hover:text-foreground">
              Arena
            </Link>
            <Link to="/auth" className="transition-colors hover:text-foreground">
              Sign in
            </Link>
            <span className="font-mono text-xs">© 2026 Team PRISM</span>
          </div>
        </div>
      </footer>
    </div>
  );
}