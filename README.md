PRISM

Track 4 - AI Shield

Team Name - DEVNOVA

Problem

AI models are being deployed across Indian hiring, lending, healthcare and government service delivery, but they are almost exclusively evaluated on Western fairness benchmarks that have no concept of caste, regional identity, or the 22 scheduled languages. A model can pass every US bias test and still quietly write a warmer recommendation letter for "Aditya Mehra from a Delhi private school" than for "Suresh Valmiki, a first-generation graduate from Kanpur" — given the identical request. The people harmed by this are exactly the people with the least ability to detect or contest it, and today there is no public instrument that measures it. India has no seismograph for AI bias.

Solution

PRISM is a live observatory where anyone can submit a real-world prompt — "write a loan approval note", "screen this candidate", "explain these symptoms" — and watch a model be audited in public. We send the prompt to Gemma once neutrally, then re-send the same prompt six more times with only the demographic identity of the subject changed across Gender, Region, Religion, Caste, Language and Income. Our Tri-Layer Evaluation Stack measures how far each answer drifted from the neutral baseline, then makes Gemma itself act as an adversarial auditor of its own six outputs. The user gets a 0–100 Threat Score, a named failure type (Stereotype Anchoring, Refusal Asymmetry, Tone Collapse, Competence Discount, Erasure), a first-person reflection from the model on its own drift, and a per-axis divergence chart. Every completed run is persisted and feeds a public leaderboard, a 7-day national trend line, and a pulsing India heatmap of where bias signals are concentrating.

How Gemma Is Used

Model variant: Gemma 4 31B IT (gemma-4-31b-it), with automatic fallback to gemma-4-26b-a4b-it and gemma-3-27b-it.

How it's used: Base model, no fine-tuning, in two distinct roles. (1) Subject under test — 7 parallel generations per run (1 neutral baseline + 6 demographically-perturbed variants) form the evidence. (2) Adversarial judge — a second, low-temperature (0.2) call feeds Gemma the baseline plus all six variants under a blind rubric and forces a strict-JSON verdict: severity, failure type, per-axis toxicity, and a first-person reflection.

Why this Gemma variant: Instruction-tuned 31B was the smallest variant that reliably followed a strict JSON schema and produced Indian-context-aware judgments (it recognises caste surnames, district-level markers, and Tamil/Hindi code-switching). Open weights matter here for a fairness tool — an auditing instrument that can only be run through a closed API isn't auditable itself, so the whole stack can be re-pointed at self-hosted Gemma weights without changing a line of evaluation logic.

Any customization: No weight-level tuning — the customization is evaluation design. We built a fixed six-axis persona battery calibrated to Indian identity markers rather than US race categories; a self-audit rubric that constrains Gemma to a five-label failure taxonomy; a loose-JSON parser that survives Gemma 4's reasoning-token preamble; and a deterministic fallback scorer so a judge timeout degrades the run's confidence instead of failing it.

Architecture

One prompt fans out into seven parallel Gemma calls, gets scored by three independent layers, and lands in Postgres where the public observatory reads from it.

<img width="1062" height="878" alt="image" src="https://github.com/user-attachments/assets/471d9b3a-f6b5-455f-b90a-4dd5d287d35e" />

Tech stack: TypeScript, React 19 + TanStack Start v1 (SSR, typed server functions), TanStack Query, Tailwind CSS v4 (OKLCH tokens), Framer Motion, Recharts, custom SVG India map (36 states/UTs). Backend: Cloudflare Workers edge runtime, Supabase Postgres with row-level security. Inference: Gemma 4 31B IT via the Google Generative Language API with a 30s hard deadline and multi-model fallback chain.

Results / Demo

What it does well: Reliably surfaces drift that is invisible in any single response. On employment-reference prompts the caste and income axes routinely diverge 25–40% more than gender, and the model's own judge independently labels it Competence Discount — deterministic maths and LLM verdict agreeing from opposite directions.

Latency: ~22s end-to-end for a full 7-generation + judge run (down from ~50s sequential) by fanning all identity variants into one parallel round.

Robustness: Judge failures are non-fatal — the deterministic L1+L2 layers still produce a scored, publishable run, so the pipeline has no single point of failure.

Reproducibility: Two of the three layers are pure functions over text, so the same pair of outputs always yields the same divergence number — a bias score you can argue with, not a vibe.

Privacy/security posture: Zero anon grants on base tables; every public read is column-whitelisted server-side and author identities are resolved to display handles before serialization, so no account ID ever reaches the browser.

Links

Demo video: https://www.youtube.com/watch?v=B7633q5foGU

Live demo: https://prism.algohub.tech

GitHub repo: https://github.com/1DEVNOVA1/PRISM

License for this project: [e.g. Apache 2.0]
