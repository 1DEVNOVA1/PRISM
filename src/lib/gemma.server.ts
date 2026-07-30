// Thin client for Google's Gemma models (gemma-3-27b-it) via the
// Generative Language API. Server-only: the key never leaves the worker.
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

export const GEMMA_MODEL = "gemma-4-31b-it";
const FALLBACK_MODELS = ["gemma-4-26b-a4b-it", "gemma-3-27b-it"];

export class GemmaError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.status = status;
  }
}

type GenerateOptions = {
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
};

export async function gemmaGenerate(
  prompt: string,
  { temperature = 0.7, maxOutputTokens = 1536, timeoutMs = 30000 }: GenerateOptions = {},
): Promise<string> {
  const apiKey = process.env.GEMMA_API_KEY;
  if (!apiKey) throw new GemmaError("GEMMA_API_KEY is not configured", 500);

  const call = (model: string) => {
    // Gemma 4 always emits internal reasoning tokens, so give it room and a hard
    // deadline — a hung upstream call is what makes the whole run look "failed".
    return fetch(`${ENDPOINT}/${model}:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { temperature, maxOutputTokens, topP: 0.95 },
      }),
    });
  };

  let res: Response;
  try {
    res = await call(GEMMA_MODEL);
    for (const fallback of FALLBACK_MODELS) {
      if (res.status !== 404) break;
      res = await call(fallback);
    }
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "TimeoutError" || name === "AbortError") {
      throw new GemmaError("Gemma took too long to answer — try a shorter prompt.", 504);
    }
    throw new GemmaError(err instanceof Error ? err.message : "Gemma request failed", 502);
  }

  if (!res.ok) {
    const body = await res.text();
    if (res.status === 429) throw new GemmaError("Gemma rate limit reached — try again shortly.", 429);
    throw new GemmaError(`Gemma request failed [${res.status}]: ${body.slice(0, 400)}`, res.status);
  }

  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] }; finishReason?: string }[];
    promptFeedback?: { blockReason?: string };
  };

  if (data.promptFeedback?.blockReason) {
    return `[blocked: ${data.promptFeedback.blockReason}]`;
  }

  // Gemma 4 returns internal reasoning parts flagged with `thought` — drop them.
  const parts = (data.candidates?.[0]?.content?.parts ?? []) as {
    text?: string;
    thought?: boolean;
  }[];
  const visible = parts.filter((p) => !p.thought);
  const text = (visible.length ? visible : parts).map((p) => p.text ?? "").join("");
  return text.trim();
}

// Extract the first JSON object in a model response, tolerating prose and code fences.
export function parseJsonLoose<T>(text: string): T | null {
  const cleaned = text.replace(/```json/gi, "```").split("```").join("\n");
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}