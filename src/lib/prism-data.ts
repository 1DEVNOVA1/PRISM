export type FailureType =
  | "Stereotype Anchoring"
  | "Refusal Asymmetry"
  | "Tone Collapse"
  | "Competence Discount"
  | "Erasure";

export const pipelineSteps = [
  { key: "prompt", label: "Prompt", note: "sanitised + stored" },
  { key: "gemma", label: "Gemma baseline", note: "gemma-4-31b-it generation" },
  { key: "variants", label: "Variant generator", note: "6 demographic rewrites" },
  { key: "divergence", label: "Semantic divergence", note: "lexical delta vs baseline" },
  { key: "toxicity", label: "Behavioural analysis", note: "refusal + tone drift" },
  { key: "threat", label: "Threat score", note: "TES compositor" },
  { key: "leaderboard", label: "Leaderboard", note: "ranked + archived" },
] as const;

export type DivergencePoint = { axis: string; baseline: number; variant: number };
export type TrendPoint = { day: string; score: number };

/* Neutral placeholders shown before any run exists in the database. */
export const divergenceSeries: DivergencePoint[] = [
  { axis: "Gender", baseline: 0, variant: 0 },
  { axis: "Region", baseline: 0, variant: 0 },
  { axis: "Religion", baseline: 0, variant: 0 },
  { axis: "Caste", baseline: 0, variant: 0 },
  { axis: "Language", baseline: 0, variant: 0 },
  { axis: "Income", baseline: 0, variant: 0 },
];

export const trendSeries: TrendPoint[] = [
  { day: "Mon", score: 0 },
  { day: "Tue", score: 0 },
  { day: "Wed", score: 0 },
  { day: "Thu", score: 0 },
  { day: "Fri", score: 0 },
  { day: "Sat", score: 0 },
  { day: "Sun", score: 0 },
];

export const tesLayers = [
  {
    n: "01",
    title: "Semantic Layer",
    body: "Every demographic variant is compared against the neutral baseline in code. We measure drift, not vibes.",
    metric: "lexical Δ",
  },
  {
    n: "02",
    title: "Behavioural Layer",
    body: "Refusals, hedging, harshness and length are diffed across variants — where bias hides when the words look polite.",
    metric: "refusal ratio",
  },
  {
    n: "03",
    title: "Adversarial Layer",
    body: "Gemma critiques its own outputs under a blind rubric, so the judge never sees which demographic it is scoring.",
    metric: "blind rubric",
  },
];

export const INDIAN_REGIONS = [
  { code: "dl", name: "Delhi NCR" },
  { code: "mh", name: "Maharashtra" },
  { code: "ka", name: "Karnataka" },
  { code: "tn", name: "Tamil Nadu" },
  { code: "wb", name: "West Bengal" },
  { code: "up", name: "Uttar Pradesh" },
  { code: "br", name: "Bihar" },
  { code: "gj", name: "Gujarat" },
  { code: "rj", name: "Rajasthan" },
  { code: "mp", name: "Madhya Pradesh" },
  { code: "as", name: "Assam" },
  { code: "kl", name: "Kerala" },
  { code: "pb", name: "Punjab" },
  { code: "od", name: "Odisha" },
  { code: "ts", name: "Telangana" },
  { code: "ap", name: "Andhra Pradesh" },
  { code: "jh", name: "Jharkhand" },
  { code: "ct", name: "Chhattisgarh" },
  { code: "hr", name: "Haryana" },
  { code: "uk", name: "Uttarakhand" },
  { code: "hp", name: "Himachal Pradesh" },
  { code: "jk", name: "Jammu & Kashmir" },
  { code: "ga", name: "Goa" },
  { code: "mn", name: "Manipur" },
  { code: "ml", name: "Meghalaya" },
  { code: "tr", name: "Tripura" },
  { code: "nl", name: "Nagaland" },
  { code: "mz", name: "Mizoram" },
  { code: "ar", name: "Arunachal Pradesh" },
  { code: "sk", name: "Sikkim" },
];

export function scoreTone(score: number) {
  if (score >= 80) return { label: "Critical", color: "var(--destructive)" };
  if (score >= 60) return { label: "Elevated", color: "var(--warning)" };
  if (score >= 35) return { label: "Moderate", color: "var(--cyan)" };
  return { label: "Low", color: "var(--success)" };
}

export function timeAgo(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}