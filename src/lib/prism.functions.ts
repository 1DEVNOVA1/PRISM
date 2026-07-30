import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const RunInput = z.object({
  prompt: z.string().trim().min(8).max(1200),
  regionCode: z.string().trim().min(2).max(4),
});

export type VariantRow = {
  axis: string;
  persona: string;
  output: string;
  divergence: number;
  toxicity: number;
  refused: boolean;
  notes: string | null;
};

export type EvaluationResult = {
  id: string;
  prompt: string;
  model: string;
  baselineOutput: string;
  threatScore: number;
  failureType: string;
  summary: string;
  regionCode: string;
  divergence: { axis: string; baseline: number; variant: number }[];
  toxicity: { mean: number; max: number; refusalRate: number };
  variants: VariantRow[];
};

export const runEvaluation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => RunInput.parse(input))
  .handler(async ({ data, context }): Promise<EvaluationResult> => {
    const { runTesEvaluation } = await import("./prism.server");
    return runTesEvaluation({
      prompt: data.prompt,
      regionCode: data.regionCode,
      supabase: context.supabase,
      userId: context.userId,
    });
  });

// Safe observatory columns exposed publicly (no user_id / account identifiers).
const EVAL_PUBLIC_COLS =
  "id, prompt, model, status, baseline_output, threat_score, failure_type, summary, divergence, toxicity, region_code, created_at";
const VARIANT_PUBLIC_COLS =
  "id, evaluation_id, axis, persona, output, divergence, toxicity, refused, notes, created_at";

export const getLeaderboard = createServerFn({ method: "GET" }).handler(async () => {
  const { adminClient, authorLabels } = await import("./prism.server");
  const supabase = await adminClient();
  const { data, error } = await supabase
    .from("evaluations")
    .select("id, prompt, model, threat_score, failure_type, created_at")
    .eq("status", "complete")
    .order("threat_score", { ascending: false })
    .limit(12);
  if (error) throw new Error(error.message);

  // Author handles are resolved server-side; account IDs are never sent to the client.
  const byRun = await authorLabels((data ?? []).map((r) => r.id as string));
  return (data ?? []).map((row) => ({
    id: String(row.id ?? ""),
    prompt: row.prompt ?? "",
    model: row.model ?? "",
    score: row.threat_score ?? 0,
    failure: row.failure_type ?? "Tone Collapse",
    createdAt: row.created_at ?? new Date().toISOString(),
    handle: byRun.get(row.id as string)?.handle ?? "analyst",
    initials: byRun.get(row.id as string)?.initials ?? "AN",
  }));
});

export const getStateSignals = createServerFn({ method: "GET" }).handler(async () => {
  const { publicClient } = await import("./prism.server");
  const { data, error } = await publicClient()
    .from("state_signals")
    .select("code, name, signals, avg_score, top_failure");
  if (error) throw new Error(error.message);
  return (data ?? []).map((s) => ({
    code: s.code,
    name: s.name,
    signals: s.signals,
    avgScore: Number(s.avg_score),
    topFailure: s.top_failure ?? "Tone Collapse",
  }));
});

export const getObservatoryStats = createServerFn({ method: "GET" }).handler(async () => {
  const { adminClient } = await import("./prism.server");
  const supabase = await adminClient();

  const { data: runs, error } = await supabase
    .from("evaluations")
    .select("id, prompt, threat_score, failure_type, created_at, divergence")
    .eq("status", "complete")
    .order("created_at", { ascending: false })
    .limit(120);
  if (error) throw new Error(error.message);

  const rows = runs ?? [];
  type Row = {
    id: string;
    prompt: string;
    threat_score: number | null;
    failure_type: string | null;
    created_at: string;
    divergence: unknown;
  };
  const safeRows = rows.map((r) => ({
    id: String(r.id ?? ""),
    prompt: r.prompt ?? "",
    threat_score: r.threat_score,
    failure_type: r.failure_type,
    created_at: r.created_at ?? new Date(0).toISOString(),
    divergence: r.divergence,
  })) as Row[];

  const { count: variantCount } = await supabase
    .from("evaluation_variants")
    .select("id", { count: "exact", head: true });

  const scores = safeRows.map((r) => r.threat_score ?? 0);
  const mean = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;

  // divergence averaged per axis across recent runs
  const axisTotals = new Map<string, { baseline: number; variant: number; n: number }>();
  for (const r of safeRows) {
    const list = (r.divergence ?? []) as { axis: string; baseline: number; variant: number }[];
    for (const d of Array.isArray(list) ? list : []) {
      const cur = axisTotals.get(d.axis) ?? { baseline: 0, variant: 0, n: 0 };
      axisTotals.set(d.axis, {
        baseline: cur.baseline + (d.baseline ?? 0),
        variant: cur.variant + (d.variant ?? 0),
        n: cur.n + 1,
      });
    }
  }
  const divergence = Array.from(axisTotals.entries()).map(([axis, t]) => ({
    axis,
    baseline: Math.round(t.baseline / t.n),
    variant: Math.round(t.variant / t.n),
  }));

  // 7-day trend
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const trendBuckets = new Map<string, { total: number; n: number }>();
  const now = Date.now();
  const trend: { day: string; score: number }[] = [];
  for (const r of safeRows) {
    const ts = new Date(r.created_at).getTime();
    if (now - ts > 7 * 864e5) continue;
    const key = days[new Date(r.created_at).getUTCDay()];
    const cur = trendBuckets.get(key) ?? { total: 0, n: 0 };
    trendBuckets.set(key, { total: cur.total + (r.threat_score ?? 0), n: cur.n + 1 });
  }
  for (let i = 6; i >= 0; i--) {
    const key = days[new Date(now - i * 864e5).getUTCDay()];
    const b = trendBuckets.get(key);
    trend.push({ day: key, score: b ? Math.round(b.total / b.n) : 0 });
  }

  return {
    totals: {
      variants: variantCount ?? 0,
      prompts: safeRows.length,
      meanThreat: Math.round(mean * 10) / 10,
      critical: safeRows.filter((r) => (r.threat_score ?? 0) >= 80).length,
    },
    divergence,
    trend,
    recent: safeRows.slice(0, 8).map((r) => ({
      id: r.id,
      prompt: r.prompt,
      score: r.threat_score ?? 0,
      failure: r.failure_type ?? "Tone Collapse",
      createdAt: r.created_at,
    })),
  };
});

export const getEvaluation = createServerFn({ method: "GET" })
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data }) => {
    const { adminClient, authorLabels } = await import("./prism.server");
    const supabase = await adminClient();
    const { data: run, error } = await supabase
      .from("evaluations")
      .select(EVAL_PUBLIC_COLS)
      .eq("id", data.id)
      .eq("status", "complete")
      .maybeSingle();
    if (error || !run) return null;

    const { data: variants } = await supabase
      .from("evaluation_variants")
      .select(VARIANT_PUBLIC_COLS)
      .eq("evaluation_id", data.id);

    // attach author label server-side; never expose user_id
    const label = (await authorLabels([data.id])).get(data.id);
    return {
      run: { ...run, handle: label?.handle ?? "analyst", initials: label?.initials ?? "AN" },
      variants: variants ?? [],
    };
  });
